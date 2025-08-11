import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { staticPlugin } from "@elysiajs/static";
import { initializeDatabase, closeDatabase, getDatabaseStatus } from "./utils/database";
import { AuthMiddleware } from "./utils/auth.middleware";
import { GameWebSocketManager } from "./websocket/gameWebSocket";
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Import route modules
import { authRoutes } from "./routes/auth.routes";
import { mongodbRoutes } from "./routes/mongodb.routes";
import { gameRoutes } from "./routes/game.routes";

// Load environment variables
import "./config/env";

const PORT = parseInt(process.env.PORT || "5000");

// Initialize WebSocket manager
const wsManager = GameWebSocketManager.getInstance();

// Create Elysia app
const app = new Elysia()
  .use(cors({
    origin: true, // In production, specify exact origins
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  }))
  .use(staticPlugin({
    assets: "public",
    prefix: "/static"
  }))
  .onError(({ error, code }) => {
    console.error(`Error ${code}:`, error);
    
    switch (code) {
      case 'NOT_FOUND':
        return { success: false, error: 'Route not found', code: 404 };
      case 'VALIDATION':
        return { success: false, error: 'Validation failed', details: error.message, code: 400 };
      case 'INTERNAL_SERVER_ERROR':
        return { success: false, error: 'Internal server error', code: 500 };
      default:
        return { success: false, error: error.message || 'Unknown error', code: 500 };
    }
  })
  .onBeforeHandle(async ({ path, headers, store }) => {
    // Skip authentication for certain routes
    const publicRoutes = [
      '/health',
      '/auth/register',
      '/auth/login',
      '/auth/refresh',
      '/docs',
      '/swagger'
    ];

    // Check if route is public
    if (publicRoutes.some(route => path.startsWith(route))) {
      return;
    }

    // Skip auth for static files
    if (path.startsWith('/static/')) {
      return;
    }

    // Apply authentication middleware to protected routes
    try {
      if (path.startsWith('/mongodb/') || path.startsWith('/game/')) {
        const context = { headers, store: { success: false } } as any;
        const authenticated = await AuthMiddleware.authenticate(context);
        if (!authenticated) {
          return { success: false, error: 'Authentication required', code: 401 };
        }
        
        // Update store with authentication result
        if (context.store?.success) {
          (store as any).success = context.store.success;
        }
        if (context.store?.user) {
          (store as any).user = context.store.user;
        }
      }
    } catch (error) {
      console.error('Authentication middleware error:', error);
      return { success: false, error: 'Authentication failed', code: 401 };
    }
  })
  .get("/health", () => ({
    success: true,
    message: "AI Dungeon Arena server is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    database: getDatabaseStatus(),
    websocket: {
      status: "running",
      port: PORT + 1, // WebSocket on PORT + 1
      connectedClients: wsManager.getConnectedClients(),
      activeRooms: wsManager.getActiveRooms()
    }
  }))
  .get("/", () => ({
    success: true,
    message: "Welcome to AI Dungeon Arena API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      auth: "/auth/*",
      game: "/game/*",
      database: "/mongodb/*",
      websocket: `ws://localhost:${PORT + 1}`
    }
  }));

// Apply route modules
authRoutes(app);
mongodbRoutes(app);
gameRoutes(app);

// Add development routes in non-production environments
if (process.env.NODE_ENV !== 'production') {
  app.get("/debug/routes", () => {
    return {
      success: true,
      routes: [
        // Auth routes
        "POST /auth/register",
        "POST /auth/login", 
        "POST /auth/refresh",
        "POST /auth/verify",
        "GET /auth/me",
        "PATCH /auth/profile",
        "POST /auth/logout",
        
        // MongoDB routes
        "POST /mongodb/:database/createResource/:tableName",
        "POST /mongodb/:database/searchResources/:tableName",
        "GET /mongodb/:database/getResource/:tableName/:id",
        "PATCH /mongodb/:database/updateResource/:tableName/:id",
        "DELETE /mongodb/:database/deleteResource/:tableName/:id",
        "POST /mongodb/:database/directAggregation/:tableName",
        "GET /mongodb/collections",
        "GET /mongodb/validateCollection/:tableName",
        
        // Game routes
        "POST /game/:database/rooms/create",
        "POST /game/:database/rooms/join/:roomId",
        "POST /game/:database/rooms/leave/:roomId",
        "POST /game/:database/players/create",
        "PATCH /game/:database/players/:playerId/move",
        "PATCH /game/:database/players/:playerId/updateStats",
        "POST /game/:database/npcs/create", 
        "POST /game/:database/npcs/:npcId/interact",
        "POST /game/:database/sessions/create",
        "POST /game/:database/sessions/:sessionId/log",
        "POST /game/:database/rooms/search",
        "POST /game/:database/analytics/player-stats"
      ]
    };
  });

  app.get("/debug/schemas", () => {
    const { getAvailableTableNames } = require("./models");
    return {
      success: true,
      availableSchemas: getAvailableTableNames(),
      description: "Available MongoDB collection schemas"
    };
  });
}

// Store server instances for cleanup
let httpServer: any = null;
let wsServer: any = null;

// Graceful shutdown handling
async function cleanup() {
  console.log('\n🔄 Shutting down gracefully...');
  
  if (wsServer) {
    console.log('🔌 Closing WebSocket server...');
    wsServer.close();
    wsServer = null;
  }
  
  if (httpServer) {
    console.log('🔌 Closing HTTP server...');
    httpServer.close();
    httpServer = null;
  }
  
  await closeDatabase();
  console.log('✅ Cleanup complete');
}

process.on('SIGINT', async () => {
  await cleanup();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await cleanup();
  process.exit(0);
});

process.on('SIGHUP', async () => {
  await cleanup();
  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Start Elysia server first
    httpServer = app.listen(PORT, () => {
      console.log(`🚀 AI Dungeon Arena HTTP server running on port ${PORT}`);
      console.log(`📚 API Documentation available at: http://localhost:${PORT}/debug/routes`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      
      if (process.env.NODE_ENV !== 'production') {
        console.log(`🔧 Debug routes enabled`);
      }
      
      // Initialize database after server starts
      initializeDatabase()
        .then(() => {
          console.log('✅ Database initialized successfully');
        })
        .catch((error) => {
          console.error('❌ Database initialization failed:', error);
        });
      
      // Start WebSocket server after HTTP server is running
      setTimeout(() => {
        try {
          wsServer = new WebSocketServer({ port: PORT + 1 });
          
          wsServer.on('connection', (ws) => {
            const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            wsManager.addClient(clientId, ws, {});
            
            ws.send(JSON.stringify({
              type: 'connected',
              message: 'Connected to AI Dungeon Arena WebSocket server',
              data: { clientId },
              timestamp: new Date()
            }));
            
            console.log(`WebSocket client connected: ${clientId}`);
            
            ws.on('message', async (message) => {
              try {
                const parsedMessage = JSON.parse(message.toString());
                const response = await wsManager.handleMessage(clientId, parsedMessage);
                
                if (response) {
                  ws.send(JSON.stringify(response));
                }
              } catch (error: any) {
                console.error('Error processing WebSocket message:', error);
                ws.send(JSON.stringify({
                  type: 'error',
                  error: 'Invalid message format',
                  timestamp: new Date()
                }));
              }
            });
            
            ws.on('close', () => {
              wsManager.removeClient(clientId);
              console.log(`WebSocket client disconnected: ${clientId}`);
            });
            
            ws.on('error', (error) => {
              console.error('WebSocket error:', error);
              wsManager.removeClient(clientId);
            });
          });

          wsServer.on('error', (error) => {
            console.error('❌ WebSocket server error:', error);
          });

          console.log(`🎮 WebSocket server: ws://localhost:${PORT + 1}`);
        } catch (wsError) {
          console.error('❌ Failed to start WebSocket server:', wsError);
        }
      }, 1000);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Initialize server
startServer();

export default app;