import mongoose from "mongoose";

export interface BaseDocument {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ElysiaContext {
  body: any;
  store: { success: boolean; user?: any };
  params: { [key: string]: string };
  query: { [key: string]: string | string[] };
  headers: { [key: string]: string };
}

export interface DatabaseConfig {
  name: string;
  collection: string;
  [key: string]: any;
}

export interface GamePosition {
  x: number;
  y: number;
  roomId?: mongoose.Types.ObjectId;
}

export interface GameStats {
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  strength: number;
  intelligence: number;
  dexterity: number;
  constitution: number;
}

export type GamePhase = 'lobby' | 'active' | 'paused' | 'completed';
export type PlayerClass = 'warrior' | 'mage' | 'rogue' | 'cleric';
export type NPCType = 'enemy' | 'neutral' | 'ally' | 'merchant' | 'quest_giver';
export type NPCBehaviorState = 'idle' | 'patrol' | 'combat' | 'conversation' | 'fleeing' | 'dead';
export type GameEventType = 'action' | 'combat' | 'dialogue' | 'system' | 'ai_decision';

export interface NotFoundError extends Error {
  status: number;
}

export interface ValidationError extends Error {
  status: number;
  details: any;
}