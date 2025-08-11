import mongoose from "mongoose";
import { GamePhase } from "../../types/common";

export const GameRoomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, maxlength: 500 },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organizations' },
  maxPlayers: { type: Number, default: 4, min: 1, max: 8 },
  currentPlayers: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Players' 
  }],
  spectators: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Users' 
  }],
  gameState: {
    phase: { 
      type: String, 
      enum: ['lobby', 'active', 'paused', 'completed'] as GamePhase[], 
      default: 'lobby' 
    },
    turn: { type: Number, default: 0, min: 0 },
    round: { type: Number, default: 1, min: 1 },
    currentPlayerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
    turnStartTime: { type: Date },
    dungeonSeed: { type: String },
    currentFloor: { type: Number, default: 1, min: 1, max: 100 },
    floorCompleted: { type: Boolean, default: false },
    events: [{
      type: { 
        type: String, 
        enum: ['player_action', 'npc_action', 'system', 'combat', 'dialogue', 'item_found', 'trap_triggered'] 
      },
      timestamp: { type: Date, default: Date.now },
      playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
      npcId: { type: mongoose.Schema.Types.ObjectId, ref: 'NPCs' },
      description: String,
      data: { type: mongoose.Schema.Types.Mixed }
    }]
  },
  settings: {
    difficulty: { 
      type: String, 
      enum: ['easy', 'medium', 'hard', 'nightmare'], 
      default: 'medium' 
    },
    aiPersonality: { 
      type: String, 
      enum: ['aggressive', 'defensive', 'balanced', 'chaotic', 'strategic'], 
      default: 'balanced' 
    },
    private: { type: Boolean, default: false },
    password: { type: String },
    allowSpectators: { type: Boolean, default: true },
    turnTimer: { type: Number, default: 30000, min: 10000, max: 120000 }, // 30 seconds default
    maxRounds: { type: Number, default: 100, min: 10, max: 1000 },
    enablePvP: { type: Boolean, default: false },
    enableChat: { type: Boolean, default: true },
    enableAILearning: { type: Boolean, default: true },
    customRules: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  dungeon: {
    layout: { type: mongoose.Schema.Types.Mixed }, // Grid-based dungeon data
    width: { type: Number, default: 20, min: 10, max: 50 },
    height: { type: Number, default: 20, min: 10, max: 50 },
    theme: { 
      type: String, 
      enum: ['dungeon', 'forest', 'cave', 'castle', 'crypt', 'volcano'], 
      default: 'dungeon' 
    },
    npcs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NPCs' }],
    items: [{ 
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
      position: { x: Number, y: Number },
      discovered: { type: Boolean, default: false },
      pickedUp: { type: Boolean, default: false }
    }],
    traps: [{
      position: { x: Number, y: Number },
      type: { 
        type: String, 
        enum: ['spike', 'poison', 'fire', 'ice', 'teleport', 'alarm'] 
      },
      damage: { type: Number, default: 10, min: 1 },
      triggered: { type: Boolean, default: false },
      visible: { type: Boolean, default: false },
      disarmed: { type: Boolean, default: false }
    }],
    exitPosition: { x: Number, y: Number },
    startPositions: [{ x: Number, y: Number }]
  },
  statistics: {
    totalTurns: { type: Number, default: 0 },
    totalCombats: { type: Number, default: 0 },
    totalDamageDealt: { type: Number, default: 0 },
    totalHealingDone: { type: Number, default: 0 },
    itemsFound: { type: Number, default: 0 },
    trapsTriggered: { type: Number, default: 0 },
    npcsKilled: { type: Number, default: 0 },
    playersRevived: { type: Number, default: 0 },
    averageTurnTime: { type: Number, default: 0 },
    gameStartTime: { type: Date },
    gameEndTime: { type: Date },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' }
  },
  chat: [{
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
    npcId: { type: mongoose.Schema.Types.ObjectId, ref: 'NPCs' },
    message: String,
    timestamp: { type: Date, default: Date.now },
    type: { 
      type: String, 
      enum: ['player', 'npc', 'system', 'whisper'], 
      default: 'player' 
    },
    targetPlayerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' } // for whispers
  }],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'GameRooms'
});

// Indexes for better performance
GameRoomSchema.index({ organizationId: 1, isActive: 1 });
GameRoomSchema.index({ 'gameState.phase': 1 });
GameRoomSchema.index({ 'settings.private': 1, isActive: 1 });
GameRoomSchema.index({ hostId: 1 });
GameRoomSchema.index({ currentPlayers: 1 });
GameRoomSchema.index({ createdAt: -1 });

// Virtual to check if room is full
GameRoomSchema.virtual('isFull').get(function() {
  return this.currentPlayers.length >= this.maxPlayers;
});

// Virtual to check if game can start
GameRoomSchema.virtual('canStart').get(function() {
  return this.currentPlayers.length >= 1 && this.gameState.phase === 'lobby';
});

// Method to add player to room
GameRoomSchema.methods.addPlayer = function(playerId: mongoose.Types.ObjectId) {
  if (this.isFull || this.currentPlayers.includes(playerId)) {
    return false;
  }
  this.currentPlayers.push(playerId);
  return true;
};

// Method to remove player from room
GameRoomSchema.methods.removePlayer = function(playerId: mongoose.Types.ObjectId) {
  const index = this.currentPlayers.indexOf(playerId);
  if (index > -1) {
    this.currentPlayers.splice(index, 1);
    
    // If host left, assign new host
    if (this.hostId.equals(playerId) && this.currentPlayers.length > 0) {
      this.hostId = this.currentPlayers[0];
    }
    
    // If no players left, mark room as inactive
    if (this.currentPlayers.length === 0) {
      this.isActive = false;
    }
    
    return true;
  }
  return false;
};

// Method to start game
GameRoomSchema.methods.startGame = function() {
  if (this.canStart) {
    this.gameState.phase = 'active';
    this.gameState.currentPlayerId = this.currentPlayers[0];
    this.gameState.turnStartTime = new Date();
    this.statistics.gameStartTime = new Date();
    return true;
  }
  return false;
};

// Method to end game
GameRoomSchema.methods.endGame = function(winnerId?: mongoose.Types.ObjectId) {
  this.gameState.phase = 'completed';
  this.statistics.gameEndTime = new Date();
  if (winnerId) {
    this.statistics.winner = winnerId;
  }
};

// Method to add chat message
GameRoomSchema.methods.addChatMessage = function(message: {
  playerId?: mongoose.Types.ObjectId;
  npcId?: mongoose.Types.ObjectId;
  message: string;
  type?: string;
  targetPlayerId?: mongoose.Types.ObjectId;
}) {
  this.chat.push({
    ...message,
    timestamp: new Date()
  });
};

export default mongoose.model('GameRoom', GameRoomSchema);