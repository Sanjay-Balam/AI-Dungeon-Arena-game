import mongoose from "mongoose";

export const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  settings: {
    maxPlayersPerRoom: { type: Number, default: 4, min: 2, max: 8 },
    allowSpectators: { type: Boolean, default: true },
    defaultTurnTimer: { type: Number, default: 30000 }, // 30 seconds
    aiDifficulty: { 
      type: String, 
      enum: ['easy', 'medium', 'hard', 'nightmare'], 
      default: 'medium' 
    },
    enableAnalytics: { type: Boolean, default: true },
    customRules: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  subscription: {
    plan: { type: String, enum: ['free', 'premium', 'enterprise'], default: 'free' },
    status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
    expiryDate: { type: Date },
    features: [{
      name: String,
      enabled: Boolean,
      limit: Number
    }]
  },
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' }],
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' }],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'Organizations'
});

// Indexes
OrganizationSchema.index({ name: 1 });
OrganizationSchema.index({ isActive: 1 });
OrganizationSchema.index({ 'subscription.status': 1 });

export default mongoose.model('Organization', OrganizationSchema);