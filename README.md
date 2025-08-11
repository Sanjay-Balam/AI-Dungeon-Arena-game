# AI Dungeon Arena

A real-time multiplayer dungeon crawler game with AI-powered NPCs. Built with Next.js frontend and Elysia.js backend.

## Project Structure

```
ai-dungeon-arena/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── config/         # Environment configuration
│   │   ├── models/         # MongoDB schemas
│   │   │   ├── game/       # Game-specific schemas
│   │   │   └── user/       # User management schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic services
│   │   ├── utils/          # Utilities and middleware
│   │   ├── websocket/      # WebSocket server
│   │   └── index.ts        # Server entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env                # Environment variables
└── frontend/               # Next.js frontend (coming soon)
    └── ...
```

## Backend Features

### 🎮 Game Systems
- **Real-time Multiplayer**: WebSocket-based game rooms and player interactions
- **AI NPCs**: Intelligent non-player characters with memory and personality
- **Dynamic Dungeons**: Procedurally generated dungeon layouts
- **Player Progression**: Leveling, stats, inventory, and equipment system
- **Combat System**: Turn-based combat with real-time elements

### 🔒 Authentication & Security
- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: User permissions and organization management
- **Multi-tenant Support**: Organization-based data separation

### 📊 Data Management
- **Dynamic Search Service**: Flexible MongoDB operations with complex queries
- **Schema Registry**: Type-safe database operations
- **Real-time Sync**: Live updates across all connected clients
- **Analytics**: Comprehensive game session and player analytics

### 🛠 Technical Stack
- **Runtime**: Bun (ultra-fast JavaScript runtime)
- **Framework**: Elysia.js (high-performance web framework)
- **Database**: MongoDB with Mongoose ODM
- **WebSocket**: Native WebSocket server for real-time communication
- **Authentication**: JWT with refresh token support

## Quick Start

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your MongoDB connection string and JWT secrets
   ```

4. Start development server:
   ```bash
   bun run dev
   ```

The backend will start on the configured port (default: 9876) with WebSocket server on port 9877.

### API Endpoints

#### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user
- `POST /auth/refresh` - Refresh JWT token

#### Game Management
- `POST /game/:database/rooms/create` - Create game room
- `POST /game/:database/rooms/join/:roomId` - Join game room
- `POST /game/:database/players/create` - Create player character
- `PATCH /game/:database/players/:playerId/move` - Move player
- `POST /game/:database/npcs/:npcId/interact` - Interact with NPC

#### Database Operations
- `POST /mongodb/:database/createResource/:tableName` - Create document
- `POST /mongodb/:database/searchResources/:tableName` - Search documents
- `GET /mongodb/:database/getResource/:tableName/:id` - Get document by ID
- `PATCH /mongodb/:database/updateResource/:tableName/:id` - Update document
- `DELETE /mongodb/:database/deleteResource/:tableName/:id` - Delete document

#### WebSocket Events
Connect to `ws://localhost:9877` and send:
- `authenticate` - Authenticate WebSocket connection
- `join_room` - Join a game room
- `player_action` - Send player action
- `chat_message` - Send chat message
- `npc_interaction` - Interact with NPC

## Environment Variables

### Required
- `MONGODB_URL` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret

### Optional
- `PORT` - HTTP server port (default: 9876)
- `WS_PORT` - WebSocket server port (default: 9877)
- `NODE_ENV` - Environment (development/production)
- `OPENAI_API_KEY` - OpenAI API key for AI NPCs

## Development

### Database
The backend includes a fallback in-memory database for development when MongoDB is not available. All features work with both real MongoDB and the fallback system.

### Real-time Features
- Player movement and actions are synchronized in real-time
- Chat system with public and private messages
- Live game state updates
- NPC interactions and responses

### AI System
- NPCs have personality traits and memory systems
- Dynamic dialogue generation
- Player relationship tracking
- Learning and adaptation capabilities

## Production Deployment

1. Set up MongoDB Atlas or self-hosted MongoDB
2. Configure environment variables
3. Build and deploy to your preferred hosting platform
4. Ensure WebSocket support is enabled

## Next Steps

- [ ] Build Next.js frontend
- [ ] Implement OpenAI integration for advanced NPC AI
- [ ] Add more game mechanics (quests, crafting, etc.)
- [ ] Implement spectator mode
- [ ] Add game replays and analytics dashboard

## License

MIT License - See LICENSE file for details.