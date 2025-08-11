import mongoose from "mongoose";
import { PlayerClass, GameStats, GamePosition } from "../../types/common";

export const PlayerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organizations' },
  name: { type: String, required: true },
  class: { 
    type: String, 
    enum: ['warrior', 'mage', 'rogue', 'cleric'] as PlayerClass[], 
    required: true 
  },
  level: { type: Number, default: 1, min: 1, max: 100 },
  experience: { type: Number, default: 0, min: 0 },
  stats: {
    health: { type: Number, default: 100, min: 0 },
    maxHealth: { type: Number, default: 100, min: 1 },
    mana: { type: Number, default: 50, min: 0 },
    maxMana: { type: Number, default: 50, min: 0 },
    strength: { type: Number, default: 10, min: 1, max: 100 },
    intelligence: { type: Number, default: 10, min: 1, max: 100 },
    dexterity: { type: Number, default: 10, min: 1, max: 100 },
    constitution: { type: Number, default: 10, min: 1, max: 100 }
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'GameRooms' }
  },
  inventory: [{
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    quantity: { type: Number, default: 1, min: 0 },
    equipped: { type: Boolean, default: false },
    durability: { type: Number, default: 100, min: 0, max: 100 }
  }],
  equipment: {
    weapon: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    armor: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    accessory1: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
    accessory2: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' }
  },
  activeEffects: [{
    name: String,
    type: { type: String, enum: ['buff', 'debuff', 'status'] },
    duration: Number, // in turns
    effect: mongoose.Schema.Types.Mixed,
    appliedAt: { type: Date, default: Date.now }
  }],
  skills: [{
    name: String,
    level: { type: Number, default: 1, min: 1, max: 10 },
    experience: { type: Number, default: 0, min: 0 },
    cooldown: { type: Number, default: 0 } // remaining cooldown in turns
  }],
  achievements: [{ type: String }],
  sessionStats: {
    damageDealt: { type: Number, default: 0 },
    damageTaken: { type: Number, default: 0 },
    healingDone: { type: Number, default: 0 },
    killCount: { type: Number, default: 0 },
    itemsFound: { type: Number, default: 0 },
    npcsInteracted: { type: Number, default: 0 }
  },
  isActive: { type: Boolean, default: true },
  isAlive: { type: Boolean, default: true },
  lastAction: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'Players'
});

// Indexes for better performance
PlayerSchema.index({ userId: 1, organizationId: 1 });
PlayerSchema.index({ 'position.roomId': 1 });
PlayerSchema.index({ isActive: 1, isAlive: 1 });
PlayerSchema.index({ level: -1 }); // For leaderboards

// Virtual for calculated stats
PlayerSchema.virtual('totalPower').get(function() {
  const stats = this.stats;
  return (stats.strength + stats.intelligence + stats.dexterity + stats.constitution) * this.level;
});

// Method to check if player can level up
PlayerSchema.methods.canLevelUp = function() {
  const expNeeded = this.level * 100; // Simple formula: level * 100
  return this.experience >= expNeeded;
};

// Method to level up player
PlayerSchema.methods.levelUp = function() {
  if (this.canLevelUp()) {
    const expNeeded = this.level * 100;
    this.experience -= expNeeded;
    this.level += 1;
    
    // Increase stats based on class
    const statGains = this.getStatGainsForClass(this.class);
    this.stats.maxHealth += statGains.health;
    this.stats.health = this.stats.maxHealth; // Full heal on level up
    this.stats.maxMana += statGains.mana;
    this.stats.mana = this.stats.maxMana; // Full mana on level up
    this.stats.strength += statGains.strength;
    this.stats.intelligence += statGains.intelligence;
    this.stats.dexterity += statGains.dexterity;
    this.stats.constitution += statGains.constitution;
    
    return true;
  }
  return false;
};

PlayerSchema.methods.getStatGainsForClass = function(playerClass: PlayerClass) {
  const baseGains = { health: 10, mana: 5, strength: 1, intelligence: 1, dexterity: 1, constitution: 1 };
  
  switch (playerClass) {
    case 'warrior':
      return { ...baseGains, health: 15, strength: 2, constitution: 2 };
    case 'mage':
      return { ...baseGains, mana: 10, intelligence: 3, dexterity: 1 };
    case 'rogue':
      return { ...baseGains, dexterity: 3, intelligence: 1, strength: 1 };
    case 'cleric':
      return { ...baseGains, mana: 8, intelligence: 2, constitution: 1 };
    default:
      return baseGains;
  }
};

export default mongoose.model('Player', PlayerSchema);