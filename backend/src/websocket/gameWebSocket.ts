import { JWTService } from '../utils/jwt';
import gameSearchService from '../services/search.service';
import { getSchemaByTableName } from '../models';

export interface GameMessage {
  type: string;
  roomId?: string;
  playerId?: string;
  data?: any;
  timestamp?: Date;
}

export interface AuthenticatedWebSocketData {
  userId?: string;
  playerId?: string;
  roomId?: string;
  database?: string;
  clientId?: string;
}

export class GameWebSocketManager {
  private static instance: GameWebSocketManager;
  private clients: Map<string, AuthenticatedWebSocketData> = new Map();
  private rooms: Map<string, Set<string>> = new Map(); // roomId -> Set of clientIds
  private websockets: Map<string, any> = new Map(); // clientId -> websocket instance

  private constructor() {}

  public static getInstance(): GameWebSocketManager {
    if (!GameWebSocketManager.instance) {
      GameWebSocketManager.instance = new GameWebSocketManager();
    }
    return GameWebSocketManager.instance;
  }

  public addClient(clientId: string, ws: any, data: AuthenticatedWebSocketData): void {
    this.clients.set(clientId, data);
    this.websockets.set(clientId, ws);
    console.log(`Client ${clientId} added`);
  }

  public removeClient(clientId: string): void {
    const clientData = this.clients.get(clientId);
    
    if (clientData?.roomId) {
      // Remove from room
      this.rooms.get(clientData.roomId)?.delete(clientId);
      
      // Notify room about disconnection
      this.broadcastToRoom(clientData.roomId, {
        type: 'player_disconnected',
        data: { playerId: clientData.playerId },
        timestamp: new Date()
      }, clientId);
      
      // Clean up empty rooms
      if (this.rooms.get(clientData.roomId)?.size === 0) {
        this.rooms.delete(clientData.roomId);
      }
    }

    this.clients.delete(clientId);
    this.websockets.delete(clientId);
    console.log(`Client ${clientId} removed`);
  }

  public async handleMessage(clientId: string, message: GameMessage): Promise<any> {
    const ws = this.websockets.get(clientId);
    const clientData = this.clients.get(clientId);

    if (!ws) {
      return { type: 'error', error: 'Client not found' };
    }

    try {
      switch (message.type) {
        case 'authenticate':
          return await this.handleAuthentication(clientId, ws, message);
        
        case 'join_room':
          return await this.handleJoinRoom(clientId, ws, message);
        
        case 'leave_room':
          return await this.handleLeaveRoom(clientId, ws, message);
        
        case 'player_action':
          return await this.handlePlayerAction(clientId, ws, message);
        
        case 'chat_message':
          return await this.handleChatMessage(clientId, ws, message);
        
        case 'npc_interaction':
          return await this.handleNPCInteraction(clientId, ws, message);
        
        case 'ping':
          return { type: 'pong', timestamp: new Date() };
        
        default:
          return { type: 'error', error: `Unknown message type: ${message.type}` };
      }
    } catch (error: any) {
      console.error('Error handling WebSocket message:', error);
      return { type: 'error', error: error.message || 'Internal server error' };
    }
  }

  private async handleAuthentication(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const { token, database } = message.data;
      
      if (!token) {
        return { type: 'error', error: 'Token is required for authentication' };
      }

      const payload = JWTService.verifyToken(token);
      if (!payload) {
        return { type: 'error', error: 'Invalid or expired token' };
      }

      // Update client data
      const clientData: AuthenticatedWebSocketData = {
        userId: payload.userId,
        database: database || 'ai-dungeon-arena',
        clientId
      };

      this.clients.set(clientId, clientData);

      console.log(`User ${payload.username} authenticated on WebSocket`);
      
      return {
        type: 'authenticated',
        data: {
          clientId,
          userId: payload.userId,
          database: clientData.database
        },
        timestamp: new Date()
      };
    } catch (error: any) {
      console.error('Authentication error:', error);
      return { type: 'error', error: 'Authentication failed' };
    }
  }

  private async handleJoinRoom(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const clientData = this.clients.get(clientId);
      
      if (!clientData?.userId) {
        return { type: 'error', error: 'Authentication required' };
      }

      const { roomId, playerId } = message.data;
      
      if (!roomId || !playerId) {
        return { type: 'error', error: 'Room ID and Player ID are required' };
      }

      // Verify player exists and belongs to user
      const playerSchema = getSchemaByTableName('Players');
      if (!playerSchema) {
        return { type: 'error', error: 'Players schema not found' };
      }

      const playerResult = await gameSearchService.getResource(
        clientData.database || 'ai-dungeon-arena',
        'Players',
        playerSchema,
        { id: playerId }
      );

      if (!playerResult.success || !playerResult.data || (playerResult.data as any).userId.toString() !== clientData.userId) {
        return { type: 'error', error: 'Player not found or unauthorized' };
      }

      // Update client data
      clientData.roomId = roomId;
      clientData.playerId = playerId;
      this.clients.set(clientId, clientData);

      // Add to room
      if (!this.rooms.has(roomId)) {
        this.rooms.set(roomId, new Set());
      }
      this.rooms.get(roomId)?.add(clientId);

      // Notify room about player joining
      this.broadcastToRoom(roomId, {
        type: 'player_joined',
        data: {
          playerId,
          player: playerResult.data
        },
        timestamp: new Date()
      }, clientId);

      console.log(`Player ${playerId} joined room ${roomId}`);
      
      return {
        type: 'room_joined',
        data: { roomId, playerId },
        timestamp: new Date()
      };
    } catch (error: any) {
      console.error('Join room error:', error);
      return { type: 'error', error: 'Failed to join room' };
    }
  }

  private async handleLeaveRoom(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const clientData = this.clients.get(clientId);
      const roomId = clientData?.roomId || message.roomId;
      const playerId = clientData?.playerId;

      if (!roomId) {
        return { type: 'error', error: 'Not in a room' };
      }

      // Remove from room
      this.rooms.get(roomId)?.delete(clientId);
      
      // Clean up empty rooms
      if (this.rooms.get(roomId)?.size === 0) {
        this.rooms.delete(roomId);
      }

      // Notify room about player leaving
      this.broadcastToRoom(roomId, {
        type: 'player_left',
        data: { playerId },
        timestamp: new Date()
      }, clientId);

      // Clear room info from client
      if (clientData) {
        clientData.roomId = undefined;
        clientData.playerId = undefined;
        this.clients.set(clientId, clientData);
      }

      console.log(`Player ${playerId} left room ${roomId}`);
      
      return {
        type: 'room_left',
        data: { roomId },
        timestamp: new Date()
      };
    } catch (error: any) {
      console.error('Leave room error:', error);
      return { type: 'error', error: 'Failed to leave room' };
    }
  }

  private async handlePlayerAction(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const clientData = this.clients.get(clientId);
      
      if (!clientData?.roomId || !clientData?.playerId) {
        return { type: 'error', error: 'Must be in a room to perform actions' };
      }

      const { action, target, position, data } = message.data;

      const actionMessage = {
        type: 'player_action',
        data: {
          playerId: clientData.playerId,
          action,
          target,
          position,
          data,
          timestamp: new Date()
        },
        timestamp: new Date()
      };

      // Broadcast action to all players in room
      this.broadcastToRoom(clientData.roomId, actionMessage);

      console.log(`Player ${clientData.playerId} performed action: ${action}`);
      
      return { type: 'action_acknowledged', data: { action } };
    } catch (error: any) {
      console.error('Player action error:', error);
      return { type: 'error', error: 'Failed to process player action' };
    }
  }

  private async handleChatMessage(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const clientData = this.clients.get(clientId);
      
      if (!clientData?.roomId || !clientData?.playerId) {
        return { type: 'error', error: 'Must be in a room to send messages' };
      }

      const { message: chatMessage, messageType = 'public' } = message.data;

      if (!chatMessage?.trim()) {
        return { type: 'error', error: 'Message cannot be empty' };
      }

      const chatData = {
        type: 'chat_message',
        data: {
          playerId: clientData.playerId,
          message: chatMessage,
          messageType,
          timestamp: new Date()
        },
        timestamp: new Date()
      };

      // Broadcast to room
      this.broadcastToRoom(clientData.roomId, chatData);

      console.log(`Chat message in room ${clientData.roomId}: ${chatMessage}`);
      
      return { type: 'message_sent', data: { message: chatMessage } };
    } catch (error: any) {
      console.error('Chat message error:', error);
      return { type: 'error', error: 'Failed to send chat message' };
    }
  }

  private async handleNPCInteraction(clientId: string, ws: any, message: GameMessage): Promise<any> {
    try {
      const clientData = this.clients.get(clientId);
      
      if (!clientData?.roomId || !clientData?.playerId) {
        return { type: 'error', error: 'Must be in a room to interact with NPCs' };
      }

      const { npcId, message: playerMessage } = message.data;

      if (!npcId || !playerMessage) {
        return { type: 'error', error: 'NPC ID and message are required' };
      }

      const interactionData = {
        type: 'npc_interaction',
        data: {
          npcId,
          playerId: clientData.playerId,
          playerMessage,
          npcResponse: `Hello! I received your message: "${playerMessage}"`, // Placeholder
          timestamp: new Date()
        },
        timestamp: new Date()
      };

      // Broadcast interaction to room
      this.broadcastToRoom(clientData.roomId, interactionData);

      console.log(`NPC interaction: Player ${clientData.playerId} -> NPC ${npcId}`);
      
      return { type: 'interaction_acknowledged', data: { npcId } };
    } catch (error: any) {
      console.error('NPC interaction error:', error);
      return { type: 'error', error: 'Failed to process NPC interaction' };
    }
  }

  private broadcastToRoom(roomId: string, message: any, excludeClientId?: string): void {
    const roomClients = this.rooms.get(roomId);
    if (!roomClients) return;

    roomClients.forEach(clientId => {
      if (clientId !== excludeClientId) {
        const ws = this.websockets.get(clientId);
        if (ws) {
          ws.send(JSON.stringify(message));
        }
      }
    });
  }

  // Public methods for external use
  public getConnectedClients(): number {
    return this.clients.size;
  }

  public getActiveRooms(): number {
    return this.rooms.size;
  }

  public getRoomPlayerCount(roomId: string): number {
    return this.rooms.get(roomId)?.size || 0;
  }

  public sendToRoom(roomId: string, message: any): void {
    this.broadcastToRoom(roomId, message);
  }

  public sendToPlayer(playerId: string, message: any): void {
    const clientId = Array.from(this.clients.entries())
      .find(([_, clientData]) => clientData.playerId === playerId)?.[0];
    
    if (clientId) {
      const ws = this.websockets.get(clientId);
      if (ws) {
        ws.send(JSON.stringify(message));
      }
    }
  }
}