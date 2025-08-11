# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (Bun Runtime)
```bash
cd backend
bun install                    # Install dependencies
bun run dev                    # Start development server with hot reload
bun run build                  # Build for production
bun run start                  # Start production server
bun run test                   # Run tests
bun run lint                   # Run ESLint
bun run type-check             # Run TypeScript type checking
```

### Frontend (Next.js)
```bash
cd frontend
npm install                    # Install dependencies (or use bun install)
npm run dev                    # Start development server
npm run build                  # Build for production
npm run start                  # Start production server
npm run lint                   # Run Next.js linting
npm run type-check             # Run TypeScript type checking
```

## Architecture Overview

This is a full-stack multiplayer game built with modern technologies:

### Backend Architecture
- **Framework**: Elysia.js with Bun runtime for high performance
- **Database**: MongoDB with Mongoose ODM, includes fallback in-memory database
- **Real-time**: Integrated Elysia WebSocket plugin for multiplayer communication
- **Authentication**: JWT-based auth with refresh tokens
- **Services**: Dynamic search service with complex aggregation pipelines

Key backend components:
- `src/index.ts` - Server entry point with middleware setup and integrated WebSocket
- `src/websocket/gameWebSocket.ts` - WebSocket manager for real-time multiplayer
- `src/services/search.service.ts` - Flexible MongoDB operations service
- `src/models/` - Schema registry for game and user entities
- `src/routes/` - API route handlers (auth, game, mongodb)
- `src/utils/database.ts` - Database connection management with fallback

### Frontend Architecture
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom components
- **State Management**: Zustand for client state
- **Real-time**: WebSocket integration via custom hooks
- **UI Components**: Custom component library in `src/components/ui/`

## Database Systems

### Primary Database (MongoDB)
- Production and development use MongoDB
- Automatic ObjectId and Date conversion in queries
- Complex aggregation pipeline support
- Multi-tenant organization support

### Fallback Database
- In-memory database when MongoDB unavailable
- Identical API to MongoDB operations
- Perfect for development and testing
- Located in `src/utils/database.fallback.ts`

## WebSocket Protocol

The game uses integrated Elysia WebSocket for real-time features at `/ws` endpoint:

### Connection
Connect to `ws://localhost:${PORT}/ws` (same port as HTTP server)

### Message Types
- `authenticate` - Authenticate with JWT token
- `join_room` / `leave_room` - Room management
- `player_action` - Player movements and actions
- `chat_message` - In-game chat
- `npc_interaction` - AI NPC interactions
- `ping` / `pong` - Connection health checks

### Connection Flow
1. Connect to WebSocket endpoint at `/ws`
2. Receive connection confirmation with client ID
3. Send `authenticate` message with JWT token
4. Join game room with `join_room` message
5. Exchange game messages within room context

### WebSocket Manager
- Singleton pattern for managing connections and rooms
- Automatic client cleanup on disconnect
- Room-based message broadcasting
- Integration with existing authentication system

## Key Features

### Game Systems
- Real-time multiplayer rooms with player synchronization
- AI-powered NPCs with memory and personality systems
- Player progression (levels, stats, inventory)
- Turn-based combat system
- Dynamic dungeon generation support

### Security & Multi-tenancy
- JWT authentication with role-based access control
- Organization-based data separation
- Request rate limiting and input validation
- MongoDB injection protection

## Environment Configuration

### Required Variables
- `MONGODB_URL` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret

### Optional Variables
- `PORT` - Server port for both HTTP and WebSocket (default: 5000)
- `OPENAI_API_KEY` - For advanced NPC AI features
- `DEFAULT_DB_NAME` - Default database name
- `NODE_ENV` - Environment mode

## Development Workflow

### Starting Development
1. Start MongoDB (or rely on fallback database)
2. Run `cd backend && bun run dev` for backend
3. Run `cd frontend && npm run dev` for frontend
4. Backend runs on port 5000 (HTTP and WebSocket integrated)
5. Frontend runs on Next.js default port (3000)

### API Testing
- Health check: `GET /health` - Shows server, database, and WebSocket status
- Debug routes (dev only): `GET /debug/routes` and `GET /debug/schemas`
- Full API documentation available in backend README.md

### Code Patterns
- All database operations go through the search service for consistency
- WebSocket messages follow structured format with type/data/timestamp
- Error handling with custom error classes and proper HTTP status codes
- Schema registry pattern for type-safe database operations
- Middleware chain for authentication and CORS handling
- Singleton WebSocket manager pattern for connection and room management

## Production Deployment

1. Build both frontend and backend
2. Ensure MongoDB connection is configured
3. Set proper environment variables
4. WebSocket is integrated - no separate configuration needed
5. Configure reverse proxy if needed (single port for HTTP and WebSocket)