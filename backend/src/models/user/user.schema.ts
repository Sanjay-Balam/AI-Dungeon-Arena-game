import mongoose from "mongoose";

export const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  profile: {
    avatar: { type: String, default: "" },
    displayName: { type: String },
    bio: { type: String, maxlength: 500 }
  },
  gameStats: {
    level: { type: Number, default: 1 },
    totalExperience: { type: Number, default: 0 },
    gamesPlayed: { type: Number, default: 0 },
    gamesWon: { type: Number, default: 0 },
    totalPlayTime: { type: Number, default: 0 }, // in seconds
    achievements: [{ type: String }]
  },
  preferences: {
    theme: { type: String, enum: ['light', 'dark'], default: 'dark' },
    notifications: { type: Boolean, default: true },
    autoJoinRooms: { type: Boolean, default: false },
    preferredClass: { 
      type: String, 
      enum: ['warrior', 'mage', 'rogue', 'cleric'], 
      default: 'warrior' 
    }
  },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organizations' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'Users'
});

// Indexes for better performance
UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ organizationId: 1 });
UserSchema.index({ isActive: 1 });

export default mongoose.model('User', UserSchema);