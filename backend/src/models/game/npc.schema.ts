import mongoose from "mongoose";
import { NPCType, NPCBehaviorState, GamePosition } from "../../types/common";

export const NPCSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  type: { 
    type: String, 
    enum: ['enemy', 'neutral', 'ally', 'merchant', 'quest_giver', 'boss'] as NPCType[], 
    required: true 
  },
  level: { type: Number, default: 1, min: 1, max: 100 },
  
  // AI Personality traits (0-1 scale)
  aiPersonality: {
    aggressiveness: { type: Number, default: 0.5, min: 0, max: 1 },
    intelligence: { type: Number, default: 0.5, min: 0, max: 1 },
    helpfulness: { type: Number, default: 0.5, min: 0, max: 1 },
    chattiness: { type: Number, default: 0.5, min: 0, max: 1 },
    memory: { type: Number, default: 0.7, min: 0, max: 1 },
    loyalty: { type: Number, default: 0.5, min: 0, max: 1 },
    greed: { type: Number, default: 0.3, min: 0, max: 1 },
    curiosity: { type: Number, default: 0.5, min: 0, max: 1 }
  },
  
  stats: {
    health: { type: Number, required: true, min: 1 },
    maxHealth: { type: Number, required: true, min: 1 },
    mana: { type: Number, default: 0, min: 0 },
    maxMana: { type: Number, default: 0, min: 0 },
    damage: { type: Number, default: 10, min: 1 },
    defense: { type: Number, default: 5, min: 0 },
    speed: { type: Number, default: 1, min: 0.1, max: 5 },
    accuracy: { type: Number, default: 0.8, min: 0, max: 1 },
    criticalChance: { type: Number, default: 0.1, min: 0, max: 1 }
  },
  
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'GameRooms', required: true },
    facing: { type: String, enum: ['north', 'south', 'east', 'west'], default: 'south' }
  },
  
  behavior: {
    state: { 
      type: String, 
      enum: ['idle', 'patrol', 'combat', 'conversation', 'fleeing', 'dead', 'stunned'] as NPCBehaviorState[], 
      default: 'idle' 
    },
    patrolRoute: [{ x: Number, y: Number }],
    currentPatrolIndex: { type: Number, default: 0 },
    homePosition: { x: Number, y: Number },
    alertRadius: { type: Number, default: 3, min: 1, max: 10 },
    aggroRadius: { type: Number, default: 2, min: 1, max: 10 },
    fleeThreshold: { type: Number, default: 0.2, min: 0, max: 1 }, // % of health to flee
    lastAction: { type: Date, default: Date.now },
    lastMovement: { type: Date, default: Date.now },
    target: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' },
    allies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NPCs' }],
    enemies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Players' }]
  },
  
  dialogue: {
    greeting: [{ 
      text: String, 
      condition: String, // JavaScript condition to evaluate
      weight: { type: Number, default: 1 } 
    }],
    idle: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    combat: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    death: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    victory: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    quest: [{ 
      text: String,
      questId: String,
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    trade: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    farewells: [{ 
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }],
    custom: [{ 
      trigger: String,
      text: String, 
      condition: String,
      weight: { type: Number, default: 1 } 
    }]
  },
  
  // NPC memory system - remembers interactions with players
  memory: [{
    playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Players', required: true },
    interactions: [{
      type: { 
        type: String, 
        enum: ['dialogue', 'combat', 'trade', 'quest', 'help', 'aggression'] 
      },
      message: String,
      timestamp: { type: Date, default: Date.now },
      context: { type: mongoose.Schema.Types.Mixed },
      sentiment: { 
        type: String, 
        enum: ['very_negative', 'negative', 'neutral', 'positive', 'very_positive'], 
        default: 'neutral' 
      },
      importance: { type: Number, default: 1, min: 1, max: 10 } // Higher = more memorable
    }],
    relationship: { type: Number, default: 0, min: -100, max: 100 },
    trustLevel: { type: Number, default: 0, min: -100, max: 100 },
    firstMet: { type: Date, default: Date.now },
    lastInteraction: { type: Date, default: Date.now },
    timesHelped: { type: Number, default: 0 },
    timesAttacked: { type: Number, default: 0 },
    itemsTraded: { type: Number, default: 0 },
    questsGiven: [{ questId: String, completed: Boolean }],
    knownSecrets: [String], // Things the player has told this NPC
    personalNotes: String // AI-generated notes about this player
  }],
  
  // NPC inventory and loot
  inventory: [{
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    quantity: { type: Number, default: 1, min: 0 },
    dropChance: { type: Number, default: 0.1, min: 0, max: 1 },
    sellPrice: { type: Number, default: 0, min: 0 },
    buyPrice: { type: Number, default: 0, min: 0 },
    stockLimit: { type: Number, default: -1 }, // -1 = unlimited
    restockTime: { type: Number, default: 0 } // minutes to restock
  }],
  
  // NPC abilities and skills
  abilities: [{
    name: String,
    description: String,
    type: { type: String, enum: ['attack', 'defense', 'utility', 'passive'] },
    cooldown: { type: Number, default: 0 }, // turns
    manaCost: { type: Number, default: 0 },
    damage: { type: Number, default: 0 },
    effect: { type: mongoose.Schema.Types.Mixed },
    aiPriority: { type: Number, default: 1, min: 1, max: 10 },
    conditions: [String], // Conditions when AI will use this ability
    lastUsed: { type: Date }
  }],
  
  // Active effects on the NPC
  activeEffects: [{
    name: String,
    type: { type: String, enum: ['buff', 'debuff', 'status'] },
    duration: Number, // in turns
    effect: mongoose.Schema.Types.Mixed,
    appliedAt: { type: Date, default: Date.now },
    appliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Players' }
  }],
  
  // Quest system
  quests: [{
    questId: { type: String, required: true },
    title: String,
    description: String,
    objectives: [String],
    rewards: [{
      type: { type: String, enum: ['experience', 'gold', 'item', 'relationship'] },
      amount: Number,
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' }
    }],
    requirements: [{
      type: { type: String, enum: ['level', 'item', 'quest_completed', 'relationship'] },
      value: mongoose.Schema.Types.Mixed
    }],
    isRepeatable: { type: Boolean, default: false },
    cooldown: { type: Number, default: 0 }, // minutes before quest can be repeated
    isActive: { type: Boolean, default: true }
  }],
  
  // AI learning data
  aiData: {
    decisionHistory: [{
      situation: String,
      decision: String,
      outcome: String,
      effectiveness: { type: Number, min: 0, max: 1 },
      timestamp: { type: Date, default: Date.now }
    }],
    learningWeight: { type: Number, default: 0.1, min: 0, max: 1 },
    adaptability: { type: Number, default: 0.5, min: 0, max: 1 },
    lastLearningUpdate: { type: Date, default: Date.now }
  },
  
  // Respawn settings
  respawn: {
    enabled: { type: Boolean, default: true },
    timeMinutes: { type: Number, default: 5, min: 1 },
    location: { 
      type: String, 
      enum: ['home', 'spawn', 'random'], 
      default: 'home' 
    },
    lastRespawn: { type: Date }
  },
  
  isActive: { type: Boolean, default: true },
  isAlive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'NPCs'
});

// Indexes for better performance
NPCSchema.index({ 'position.roomId': 1 });
NPCSchema.index({ type: 1, isActive: 1 });
NPCSchema.index({ 'behavior.state': 1 });
NPCSchema.index({ level: 1 });
NPCSchema.index({ 'memory.playerId': 1 });

// Virtual to check if NPC is in combat
NPCSchema.virtual('inCombat').get(function() {
  return this.behavior.state === 'combat';
});

// Virtual to check if NPC can trade
NPCSchema.virtual('canTrade').get(function() {
  return this.type === 'merchant' && this.inventory.length > 0 && this.isAlive;
});

// Method to get relationship with specific player
NPCSchema.methods.getRelationshipWithPlayer = function(playerId: mongoose.Types.ObjectId) {
  const memory = this.memory.find((m: any) => m.playerId.equals(playerId));
  return memory ? memory.relationship : 0;
};

// Method to update relationship with player
NPCSchema.methods.updateRelationship = function(playerId: mongoose.Types.ObjectId, change: number) {
  let memory = this.memory.find((m: any) => m.playerId.equals(playerId));
  
  if (!memory) {
    memory = {
      playerId,
      interactions: [],
      relationship: 0,
      trustLevel: 0,
      firstMet: new Date(),
      lastInteraction: new Date(),
      timesHelped: 0,
      timesAttacked: 0,
      itemsTraded: 0,
      questsGiven: [],
      knownSecrets: [],
      personalNotes: ''
    };
    this.memory.push(memory);
  }
  
  memory.relationship = Math.max(-100, Math.min(100, memory.relationship + change));
  memory.lastInteraction = new Date();
};

// Method to add interaction to memory
NPCSchema.methods.addInteraction = function(
  playerId: mongoose.Types.ObjectId, 
  interaction: {
    type: string;
    message?: string;
    context?: any;
    sentiment?: string;
    importance?: number;
  }
) {
  let memory = this.memory.find((m: any) => m.playerId.equals(playerId));
  
  if (!memory) {
    this.updateRelationship(playerId, 0); // Create memory entry
    memory = this.memory.find((m: any) => m.playerId.equals(playerId));
  }
  
  if (memory) {
    memory.interactions.push({
      ...interaction,
      timestamp: new Date()
    });
    
    // Keep only the most recent 50 interactions to manage memory size
    if (memory.interactions.length > 50) {
      memory.interactions = memory.interactions.slice(-50);
    }
  }
};

// Method to check if NPC should flee
NPCSchema.methods.shouldFlee = function() {
  const healthPercent = this.stats.health / this.stats.maxHealth;
  return healthPercent <= this.behavior.fleeThreshold && this.aiPersonality.aggressiveness < 0.7;
};

// Method to get available dialogue based on context
NPCSchema.methods.getDialogue = function(context: string, playerId?: mongoose.Types.ObjectId) {
  const dialogues = this.dialogue[context] || [];
  
  if (dialogues.length === 0) {
    return null;
  }
  
  // Filter dialogues based on conditions
  const validDialogues = dialogues.filter((d: any) => {
    if (!d.condition) return true;
    
    try {
      // Simple condition evaluation (in production, use a safer evaluator)
      const relationship = playerId ? this.getRelationshipWithPlayer(playerId) : 0;
      const level = this.level;
      const health = this.stats.health;
      const maxHealth = this.stats.maxHealth;
      
      // eslint-disable-next-line no-eval
      return eval(d.condition);
    } catch (error) {
      console.warn(`Error evaluating dialogue condition: ${d.condition}`, error);
      return true;
    }
  });
  
  if (validDialogues.length === 0) {
    return null;
  }
  
  // Weighted random selection
  const totalWeight = validDialogues.reduce((sum: number, d: any) => sum + (d.weight || 1), 0);
  let random = Math.random() * totalWeight;
  
  for (const dialogue of validDialogues) {
    random -= dialogue.weight || 1;
    if (random <= 0) {
      return dialogue.text;
    }
  }
  
  return validDialogues[0].text; // Fallback
};

export default mongoose.model('NPC', NPCSchema);