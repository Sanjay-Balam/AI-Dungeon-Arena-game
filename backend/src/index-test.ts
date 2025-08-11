import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { staticPlugin } from "@elysiajs/static";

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
      health: "/health"
    }
  }));

// Start server
console.log(`Starting server on port ${PORT}...`);

app.listen(PORT, () => {
  console.log(`🚀 AI Dungeon Arena HTTP server running on port ${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

export default app;