import mongoose from "mongoose";

export const ItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['weapon', 'armor', 'accessory', 'consumable', 'quest', 'misc', 'spell_scroll', 'key'], 
    required: true 
  },
  
  // Item rarity and value
  rarity: { 
    type: String, 
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'], 
    default: 'common' 
  },
  value: { type: Number, default: 0, min: 0 }, // Base gold value
  weight: { type: Number, default: 1, min: 0 }, // For inventory management
  stackable: { type: Boolean, default: false },
  maxStack: { type: Number, default: 1, min: 1 },
  
  // Equipment specific properties
  equipment: {
    slot: { 
      type: String, 
      enum: ['weapon', 'armor', 'accessory1', 'accessory2', 'none'], 
      default: 'none' 
    },
    durability: { type: Number, default: 100, min: 0, max: 100 },
    maxDurability: { type: Number, default: 100, min: 1 },
    repairCost: { type: Number, default: 0, min: 0 },
    
    // Stat bonuses
    bonuses: {
      health: { type: Number, default: 0 },
      mana: { type: Number, default: 0 },
      strength: { type: Number, default: 0 },
      intelligence: { type: Number, default: 0 },
      dexterity: { type: Number, default: 0 },
      constitution: { type: Number, default: 0 },
      damage: { type: Number, default: 0 },
      defense: { type: Number, default: 0 },
      speed: { type: Number, default: 0 },
      accuracy: { type: Number, default: 0 },
      criticalChance: { type: Number, default: 0 },
      magicResistance: { type: Number, default: 0 }
    },
    
    // Special effects
    effects: [{
      name: String,
      description: String,
      type: { type: String, enum: ['passive', 'on_use', 'on_hit', 'on_equip'] },
      trigger: String, // Condition for effect to activate
      value: mongoose.Schema.Types.Mixed,
      duration: Number, // in turns, 0 = permanent
      cooldown: Number // in turns
    }],
    
    // Level requirements
    requirements: {
      level: { type: Number, default: 1, min: 1 },
      class: [{ type: String, enum: ['warrior', 'mage', 'rogue', 'cleric'] }],
      strength: { type: Number, default: 0, min: 0 },
      intelligence: { type: Number, default: 0, min: 0 },
      dexterity: { type: Number, default: 0, min: 0 },
      constitution: { type: Number, default: 0, min: 0 }
    }
  },
  
  // Consumable specific properties
  consumable: {
    uses: { type: Number, default: 1, min: 1 }, // How many times it can be used
    effects: [{
      type: { 
        type: String, 
        enum: ['heal', 'mana_restore', 'buff', 'debuff', 'damage', 'teleport', 'reveal'] 
      },
      value: Number,
      duration: Number, // in turns
      target: { type: String, enum: ['self', 'ally', 'enemy', 'area'], default: 'self' },
      range: { type: Number, default: 1 } // range in tiles
    }],
    consumeOnUse: { type: Boolean, default: true }
  },
  
  // Quest item properties
  quest: {
    questId: String,
    isKeyItem: { type: Boolean, default: false },
    canDrop: { type: Boolean, default: true },
    canSell: { type: Boolean, default: true },
    canTrade: { type: Boolean, default: true }
  },
  
  // Crafting properties
  crafting: {
    isCraftable: { type: Boolean, default: false },
    recipe: [{
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' },
      quantity: { type: Number, default: 1, min: 1 }
    }],
    craftingLevel: { type: Number, default: 1, min: 1 },
    craftingTime: { type: Number, default: 1 }, // in game turns
    craftingStation: String, // Required crafting station
    skill: { type: String, enum: ['smithing', 'alchemy', 'enchanting', 'cooking'] }
  },
  
  // Loot properties
  loot: {
    dropRate: { type: Number, default: 0.1, min: 0, max: 1 },
    minLevel: { type: Number, default: 1, min: 1 },
    maxLevel: { type: Number, default: 100, min: 1 },
    sources: [{ // Where this item can be found
      type: { type: String, enum: ['monster', 'chest', 'merchant', 'quest', 'craft', 'environment'] },
      sourceId: String, // ID of the source (monster type, merchant, etc.)
      chance: { type: Number, min: 0, max: 1 }
    }]
  },
  
  // Visual properties
  appearance: {
    icon: { type: String, default: 'default_item.png' },
    color: { type: String, default: '#FFFFFF' },
    glowColor: String, // For special items
    model: String, // 3D model file if applicable
    animations: [String] // Animation files
  },
  
  // Flavor and lore
  flavor: {
    loreText: String,
    discoveredBy: String, // Famous character who discovered it
    origin: String, // Where it came from
    legends: [String] // Stories about this item
  },
  
  // Technical properties
  technical: {
    isUnique: { type: Boolean, default: false }, // Only one can exist
    isGenerated: { type: Boolean, default: false }, // Procedurally generated
    generationSeed: String, // For procedural items
    version: { type: String, default: '1.0' }, // For item balance updates
    tags: [String], // For categorization and searches
    isDeprecated: { type: Boolean, default: false },
    replacedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Items' }
  },
  
  // Market properties
  market: {
    basePrice: { type: Number, default: 0, min: 0 },
    currentPrice: { type: Number, default: 0, min: 0 },
    priceHistory: [{
      price: Number,
      timestamp: { type: Date, default: Date.now },
      volume: Number // Number of items sold at this price
    }],
    demand: { type: Number, default: 1, min: 0 }, // Market demand multiplier
    supply: { type: Number, default: 1, min: 0 }, // Market supply multiplier
    isMarketable: { type: Boolean, default: true }
  },
  
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'Items'
});

// Indexes for better performance
ItemSchema.index({ name: 1 });
ItemSchema.index({ type: 1, rarity: 1 });
ItemSchema.index({ 'equipment.slot': 1 });
ItemSchema.index({ 'equipment.requirements.level': 1 });
ItemSchema.index({ 'loot.minLevel': 1, 'loot.maxLevel': 1 });
ItemSchema.index({ 'technical.tags': 1 });
ItemSchema.index({ isActive: 1 });

// Virtual to calculate effective value based on market conditions
ItemSchema.virtual('effectiveValue').get(function() {
  const baseValue = this.value || this.market.basePrice || 0;
  const currentMarketPrice = this.market.currentPrice || baseValue;
  const demandMultiplier = this.market.demand || 1;
  const supplyDivisor = this.market.supply || 1;
  
  return Math.floor(baseValue * (demandMultiplier / supplyDivisor) * 
                   (currentMarketPrice / baseValue));
});

// Virtual to check if item is equipment
ItemSchema.virtual('isEquipment').get(function() {
  return ['weapon', 'armor', 'accessory'].includes(this.type);
});

// Virtual to check if item is consumable
ItemSchema.virtual('isConsumable').get(function() {
  return this.type === 'consumable';
});

// Virtual to get total stat bonus
ItemSchema.virtual('totalStatBonus').get(function() {
  if (!this.isEquipment) return 0;
  
  const bonuses = this.equipment.bonuses;
  return Object.values(bonuses).reduce((sum: number, bonus: any) => 
    sum + Math.abs(bonus || 0), 0);
});

// Method to check if player can use this item
ItemSchema.methods.canPlayerUse = function(player: any) {
  if (!this.equipment.requirements) return true;
  
  const req = this.equipment.requirements;
  
  // Check level requirement
  if (req.level && player.level < req.level) return false;
  
  // Check class requirement
  if (req.class && req.class.length > 0 && !req.class.includes(player.class)) {
    return false;
  }
  
  // Check stat requirements
  const stats = player.stats;
  if (req.strength && stats.strength < req.strength) return false;
  if (req.intelligence && stats.intelligence < req.intelligence) return false;
  if (req.dexterity && stats.dexterity < req.dexterity) return false;
  if (req.constitution && stats.constitution < req.constitution) return false;
  
  return true;
};

// Method to get item repair cost
ItemSchema.methods.getRepairCost = function() {
  if (!this.isEquipment) return 0;
  
  const durabilityLost = this.equipment.maxDurability - this.equipment.durability;
  const baseRepairCost = this.equipment.repairCost || (this.value * 0.1);
  
  return Math.floor(baseRepairCost * (durabilityLost / this.equipment.maxDurability));
};

// Method to apply item effects
ItemSchema.methods.getEffectsForTrigger = function(trigger: string) {
  if (!this.isEquipment) return [];
  
  return this.equipment.effects.filter((effect: any) => effect.type === trigger);
};

// Method to use consumable item
ItemSchema.methods.useConsumable = function(target: any, context: any = {}) {
  if (!this.isConsumable) return { success: false, message: "Item is not consumable" };
  
  const effects = this.consumable.effects;
  const results = [];
  
  for (const effect of effects) {
    const result = this.applyConsumableEffect(effect, target, context);
    results.push(result);
  }
  
  // Decrease uses if item is consumed on use
  if (this.consumable.consumeOnUse) {
    this.consumable.uses -= 1;
  }
  
  return {
    success: true,
    effects: results,
    usesRemaining: this.consumable.uses
  };
};

// Helper method to apply a single consumable effect
ItemSchema.methods.applyConsumableEffect = function(effect: any, target: any, context: any) {
  const result = { type: effect.type, value: effect.value, success: true, message: '' };
  
  switch (effect.type) {
    case 'heal':
      const healAmount = Math.min(effect.value, target.stats.maxHealth - target.stats.health);
      target.stats.health += healAmount;
      result.value = healAmount;
      result.message = `Healed for ${healAmount} health`;
      break;
      
    case 'mana_restore':
      const manaAmount = Math.min(effect.value, target.stats.maxMana - target.stats.mana);
      target.stats.mana += manaAmount;
      result.value = manaAmount;
      result.message = `Restored ${manaAmount} mana`;
      break;
      
    case 'damage':
      target.stats.health -= effect.value;
      result.message = `Dealt ${effect.value} damage`;
      break;
      
    default:
      result.success = false;
      result.message = `Unknown effect type: ${effect.type}`;
  }
  
  return result;
};

export default mongoose.model('Item', ItemSchema);