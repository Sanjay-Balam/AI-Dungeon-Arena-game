import mongoose from "mongoose";
import { GameEventType } from "../../types/common";

export const GameSessionSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'GameRooms', required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organizations' },
  sessionId: { type: String, required: true }, // UUID for the session
  
  players: [{
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
    joinedAt: { type: Date, default: Date.now },
    leftAt: { type: Date },
    finalLevel: { type: Number },
    finalExperience: { type: Number },
    isWinner: { type: Boolean, default: false }
  }],
  
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  duration: { type: Number }, // in seconds, calculated when session ends
  
  status: { 
    type: String, 
    enum: ['active', 'completed', 'abandoned', 'paused'], 
    default: 'active' 
  },
  
  outcome: {
    type: { 
      type: String, 
      enum: ['victory', 'defeat', 'timeout', 'abandoned', 'draw'] 
    },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
    finalFloor: { type: Number },
    reason: String
  },
  
  // Game statistics
  statistics: {
    totalTurns: { type: Number, default: 0 },
    totalActions: { type: Number, default: 0 },
    totalCombats: { type: Number, default: 0 },
    totalDamageDealt: { type: Number, default: 0 },
    totalDamageTaken: { type: Number, default: 0 },
    totalHealingDone: { type: Number, default: 0 },
    itemsFound: { type: Number, default: 0 },
    itemsUsed: { type: Number, default: 0 },
    npcsInteracted: { type: Number, default: 0 },
    npcsKilled: { type: Number, default: 0 },
    playersRevived: { type: Number, default: 0 },
    trapsTriggered: { type: Number, default: 0 },
    trapsDisarmed: { type: Number, default: 0 },
    secretsFound: { type: Number, default: 0 },
    questsCompleted: { type: Number, default: 0 },
    floorsCompleted: { type: Number, default: 0 },
    averageTurnTime: { type: Number, default: 0 }, // in seconds
    longestTurn: { type: Number, default: 0 }, // in seconds
    shortestTurn: { type: Number, default: 0 } // in seconds
  },
  
  // Detailed game logs
  logs: [{
    id: { type: String, required: true }, // UUID for each log entry
    timestamp: { type: Date, default: Date.now },
    turn: { type: Number, required: true },
    type: { 
      type: String, 
      enum: ['action', 'combat', 'dialogue', 'system', 'ai_decision', 'item', 'trap', 'quest'] as GameEventType[] 
    },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
    npcId: { type: mongoose.Schema.Types.ObjectId, ref: 'NPCs' },
    action: String, // The action taken
    target: { type: mongoose.Schema.Types.ObjectId }, // Target of the action
    position: { x: Number, y: Number }, // Position where action occurred
    message: { type: String, required: true },
    data: { type: mongoose.Schema.Types.Mixed }, // Additional structured data
    success: { type: Boolean }, // Whether the action succeeded
    damage: { type: Number }, // Damage dealt/taken
    healing: { type: Number }, // Healing done
    experienceGained: { type: Number },
    itemsInvolved: [{ 
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
      quantity: Number,
      action: { type: String, enum: ['found', 'used', 'equipped', 'dropped', 'traded'] }
    }]
  }],
  
  // AI decision tracking
  aiDecisions: [{
    id: { type: String, required: true }, // UUID for each decision
    npcId: { type: mongoose.Schema.Types.ObjectId, ref: 'NPCs', required: true },
    timestamp: { type: Date, default: Date.now },
    turn: { type: Number, required: true },
    situation: String, // Description of the situation
    availableActions: [String], // What actions were available
    chosenAction: String, // What action was chosen
    reasoning: String, // AI's reasoning for the decision
    context: { type: mongoose.Schema.Types.Mixed }, // Game state at decision time
    outcome: String, // What happened as a result
    effectiveness: { type: Number, min: 0, max: 1 }, // How effective was the decision
    playerReactions: [{ // How players reacted to this decision
      playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
      reaction: { type: String, enum: ['positive', 'negative', 'neutral'] },
      relationshipChange: Number
    }],
    learningData: { type: mongoose.Schema.Types.Mixed } // Data for AI learning
  }],
  
  // Chat messages during the session
  chatHistory: [{
    id: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    turn: { type: Number },
    senderId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Player or NPC
    senderType: { type: String, enum: ['player', 'npc', 'system'], required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId }, // For private messages
    message: String,
    messageType: { 
      type: String, 
      enum: ['public', 'private', 'system', 'emote', 'trade', 'combat'] 
    },
    language: { type: String, default: 'en' }, // For future localization
    isVisible: { type: Boolean, default: true } // Can be hidden by moderators
  }],
  
  // Player actions for replay functionality
  playerActions: [{
    id: { type: String, required: true },
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players', required: true },
    timestamp: { type: Date, default: Date.now },
    turn: { type: Number, required: true },
    actionType: { 
      type: String, 
      enum: ['move', 'attack', 'cast', 'use_item', 'interact', 'trade', 'rest'] 
    },
    fromPosition: { x: Number, y: Number },
    toPosition: { x: Number, y: Number },
    target: { type: mongoose.Schema.Types.ObjectId },
    itemUsed: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    spellCast: String,
    parameters: { type: mongoose.Schema.Types.Mixed },
    result: { type: mongoose.Schema.Types.Mixed },
    timeTaken: { type: Number } // milliseconds
  }],
  
  // Performance metrics
  performance: {
    averageResponseTime: { type: Number }, // Average API response time
    peakMemoryUsage: { type: Number }, // Peak memory usage during session
    databaseQueries: { type: Number }, // Total database queries
    aiProcessingTime: { type: Number }, // Total time spent on AI processing
    networkLatency: [{ // Network latency samples
      playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
      timestamp: { type: Date },
      latency: { type: Number } // in milliseconds
    }],
    errorCount: { type: Number, default: 0 },
    warningCount: { type: Number, default: 0 }
  },
  
  // Session metadata
  metadata: {
    gameVersion: String,
    serverVersion: String,
    clientVersions: [{ 
      playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
      version: String 
    }],
    difficulty: String,
    gameMode: String,
    customRules: { type: mongoose.Schema.Types.Mixed },
    tags: [String], // For categorizing sessions
    notes: String // Admin notes about the session
  },
  
  isArchived: { type: Boolean, default: false },
  archiveDate: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'GameSessions'
});

// Indexes for better performance
GameSessionSchema.index({ roomId: 1, status: 1 });
GameSessionSchema.index({ 'players.userId': 1 });
GameSessionSchema.index({ organizationId: 1, status: 1 });
GameSessionSchema.index({ startTime: -1 }); // For recent sessions
GameSessionSchema.index({ 'outcome.type': 1 }); // For outcome analysis
GameSessionSchema.index({ sessionId: 1 }, { unique: true });
GameSessionSchema.index({ 'logs.timestamp': 1 }); // For log queries
GameSessionSchema.index({ 'aiDecisions.npcId': 1 }); // For AI analysis
GameSessionSchema.index({ isArchived: 1, archiveDate: 1 });

// Virtual to calculate session duration
GameSessionSchema.virtual('sessionDuration').get(function() {
  if (this.endTime && this.startTime) {
    return Math.floor((this.endTime.getTime() - this.startTime.getTime()) / 1000);
  }
  return this.duration || 0;
});

// Virtual to check if session is ongoing
GameSessionSchema.virtual('isOngoing').get(function() {
  return this.status === 'active' || this.status === 'paused';
});

// Method to end session
GameSessionSchema.methods.endSession = function(outcome: {
  type: string;
  winnerId?: mongoose.Types.ObjectId;
  finalFloor?: number;
  reason?: string;
}) {
  this.endTime = new Date();
  this.duration = Math.floor((this.endTime.getTime() - this.startTime.getTime()) / 1000);
  this.status = 'completed';
  this.outcome = outcome;
  
  // Update player statistics
  this.players.forEach((player: any) => {
    if (outcome.winnerId && player.playerId.equals(outcome.winnerId)) {
      player.isWinner = true;
    }
  });
};

// Method to add log entry
GameSessionSchema.methods.addLog = function(logEntry: {
  type: string;
  playerId?: mongoose.Types.ObjectId;
  npcId?: mongoose.Types.ObjectId;
  action?: string;
  target?: mongoose.Types.ObjectId;
  position?: { x: number; y: number };
  message: string;
  data?: any;
  success?: boolean;
  damage?: number;
  healing?: number;
  experienceGained?: number;
  itemsInvolved?: any[];
}) {
  const log = {
    ...logEntry,
    id: new mongoose.Types.ObjectId().toHexString(),
    timestamp: new Date(),
    turn: this.statistics.totalTurns
  };
  
  this.logs.push(log);
  this.statistics.totalActions += 1;
};

// Method to add AI decision
GameSessionSchema.methods.addAIDecision = function(decision: {
  npcId: mongoose.Types.ObjectId;
  situation: string;
  availableActions: string[];
  chosenAction: string;
  reasoning: string;
  context?: any;
  outcome?: string;
  effectiveness?: number;
  playerReactions?: any[];
  learningData?: any;
}) {
  const aiDecision = {
    ...decision,
    id: new mongoose.Types.ObjectId().toHexString(),
    timestamp: new Date(),
    turn: this.statistics.totalTurns
  };
  
  this.aiDecisions.push(aiDecision);
};

// Method to add chat message
GameSessionSchema.methods.addChatMessage = function(message: {
  senderId: mongoose.Types.ObjectId;
  senderType: string;
  recipientId?: mongoose.Types.ObjectId;
  message: string;
  messageType?: string;
  language?: string;
}) {
  const chatMessage = {
    ...message,
    id: new mongoose.Types.ObjectId().toHexString(),
    timestamp: new Date(),
    turn: this.statistics.totalTurns
  };
  
  this.chatHistory.push(chatMessage);
};

// Method to record player action
GameSessionSchema.methods.recordPlayerAction = function(action: {
  playerId: mongoose.Types.ObjectId;
  actionType: string;
  fromPosition?: { x: number; y: number };
  toPosition?: { x: number; y: number };
  target?: mongoose.Types.ObjectId;
  itemUsed?: mongoose.Types.ObjectId;
  spellCast?: string;
  parameters?: any;
  result?: any;
  timeTaken?: number;
}) {
  const playerAction = {
    ...action,
    id: new mongoose.Types.ObjectId().toHexString(),
    timestamp: new Date(),
    turn: this.statistics.totalTurns
  };
  
  this.playerActions.push(playerAction);
};

export default mongoose.model('GameSession', GameSessionSchema);