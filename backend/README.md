# AI Dungeon Arena - Backend

High-performance game server built with Elysia.js and Bun runtime.

## Architecture

```
src/
├── config/          # Environment configuration
├── models/          # MongoDB schemas and model registry
│   ├── game/        # Game entities (Player, GameRoom, NPC, etc.)
│   └── user/        # User management (User, Organization)
├── routes/          # API route handlers
│   ├── auth.routes.ts      # Authentication endpoints
│   ├── game.routes.ts      # Game-specific endpoints
│   └── mongodb.routes.ts   # Dynamic database operations
├── services/        # Business logic services
│   └── search.service.ts   # Dynamic MongoDB operations
├── utils/           # Utilities and middleware
│   ├── auth.middleware.ts  # JWT authentication
│   ├── database.ts         # Database connection management
│   ├── database.fallback.ts # In-memory fallback database
│   └── jwt.ts              # JWT utilities
├── websocket/       # Real-time communication
│   └── gameServer.ts       # WebSocket game server
└── index.ts         # Server entry point
```

## Key Features

### Dynamic Search Service
- Flexible MongoDB operations with complex aggregation pipelines
- Automatic ObjectId and Date conversion
- Cross-database operations
- Paginated search results

### Authentication System
- JWT-based authentication with refresh tokens
- Role-based access control
- Multi-tenant organization support
- Secure password hashing

### Game Systems
- Real-time multiplayer rooms
- Player progression and inventory
- AI NPC system with memory and personality
- Comprehensive game session logging

### WebSocket Server
- Room-based communication
- Real-time player actions and chat
- NPC interactions
- Connection management with heartbeat

## Quick Start

1. Install dependencies:
   ```bash
   bun install
   ```

2. Set up environment:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Start development server:
   ```bash
   bun run dev
   ```

## API Documentation

### Health Check
```bash
GET /health
# Returns server status, database connection, and WebSocket info
```

### Authentication
```bash
POST /auth/register
POST /auth/login  
GET /auth/me
POST /auth/refresh
```

### Game Operations
```bash
POST /game/:database/rooms/create
POST /game/:database/rooms/join/:roomId
POST /game/:database/players/create
PATCH /game/:database/players/:playerId/move
POST /game/:database/npcs/create
POST /game/:database/npcs/:npcId/interact
```

### Database Operations
```bash
POST /mongodb/:database/createResource/:tableName
POST /mongodb/:database/searchResources/:tableName  
GET /mongodb/:database/getResource/:tableName/:id
PATCH /mongodb/:database/updateResource/:tableName/:id
DELETE /mongodb/:database/deleteResource/:tableName/:id
POST /mongodb/:database/directAggregation/:tableName
```

## WebSocket Protocol

Connect to WebSocket server and send JSON messages:

```javascript
// Authentication
{
  "type": "authenticate",
  "data": {
    "token": "jwt-token",
    "database": "game-db"
  }
}

// Join room
{
  "type": "join_room", 
  "data": {
    "roomId": "room-id",
    "playerId": "player-id"
  }
}

// Player action
{
  "type": "player_action",
  "data": {
    "action": "move",
    "position": { "x": 5, "y": 3 }
  }
}
```

## Database Schemas

### Core Game Entities
- **Users**: Player accounts and profiles
- **Organizations**: Multi-tenant organization support
- **Players**: In-game player characters
- **GameRooms**: Multiplayer game sessions
- **NPCs**: AI-powered non-player characters
- **GameSessions**: Detailed game session logs
- **Items**: Equipment and consumable items

### NPC AI System
NPCs include:
- Personality traits (aggressiveness, intelligence, etc.)
- Memory system for player interactions
- Dynamic dialogue generation
- Relationship tracking with players
- Learning and adaptation capabilities

## Environment Variables

### Required
- `MONGODB_URL`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret

### Optional
- `PORT`: HTTP server port (default: 9876)
- `WS_PORT`: WebSocket port (default: 9877) 
- `JWT_SECRET_FOR_TABLET_USER`: Tablet user JWT secret
- `DEFAULT_DB_NAME`: Default database name
- `OPENAI_API_KEY`: OpenAI API key for advanced NPCs

## Development Features

### Hot Reloading
```bash
bun run dev  # Starts with file watching
```

### Debug Routes
Available in development mode:
- `GET /debug/routes` - List all available routes
- `GET /debug/schemas` - List all database schemas

### Database Fallback
Automatic fallback to in-memory database when MongoDB is unavailable:
- All operations work identically
- Great for testing and development
- Automatic detection and switching

## Production Deployment

1. Build the application:
   ```bash
   bun run build
   ```

2. Start production server:
   ```bash
   bun run start
   ```

3. Ensure proper environment variables are set
4. Configure reverse proxy if needed
5. Enable WebSocket support in your hosting platform

## Performance Notes

- Built with Bun runtime for maximum performance
- Efficient WebSocket connection management
- Optimized MongoDB queries with proper indexing
- Automatic connection pooling and caching
- Graceful shutdown handling

## Security Features

- JWT authentication with configurable expiration
- Request rate limiting
- Input validation and sanitization
- MongoDB injection protection
- CORS configuration for cross-origin requests