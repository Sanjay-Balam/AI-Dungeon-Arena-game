import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { staticPlugin } from "@elysiajs/static";
import { AuthMiddleware } from "./utils/auth.middleware";

// Import route modules
import { authRoutes } from "./routes/auth.routes";
import { mongodbRoutes } from "./routes/mongodb.routes";
import { gameRoutes } from "./routes/game.routes";

// Load environment variables
import "./config/env";

const PORT = parseInt(process.env.PORT || "4000");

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
  .get("/health", () => ({
    success: true,
    message: "AI Dungeon Arena server is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  }))
  .get("/", () => ({
    success: true,
    message: "Welcome to AI Dungeon Arena API",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      auth: "/auth/*",
      game: "/game/*",
      database: "/mongodb/*"
    }
  }));

// Apply route modules
try {
  authRoutes(app);
  mongodbRoutes(app);
  gameRoutes(app);
  console.log("✅ Routes loaded successfully");
} catch (error) {
  console.error("❌ Error loading routes:", error);
}

// Start server
console.log(`Starting server on port ${PORT}...`);

app.listen(PORT, () => {
  console.log(`🚀 AI Dungeon Arena HTTP server running on port ${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

export default app;