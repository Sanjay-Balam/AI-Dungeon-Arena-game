import mongoose from "mongoose";

// Import all schemas
import { UserSchema } from "./user/user.schema";
import { OrganizationSchema } from "./user/organization.schema";
import { PlayerSchema } from "./game/player.schema";
import { GameRoomSchema } from "./game/gameRoom.schema";
import { NPCSchema } from "./game/npc.schema";
import { GameSessionSchema } from "./game/gameSession.schema";
import { ItemSchema } from "./game/item.schema";

// Schema registry for dynamic search service
export const schemaRegistry: { [key: string]: mongoose.Schema } = {
  // User schemas
  Users: UserSchema,
  Organizations: OrganizationSchema,
  
  // Game schemas
  Players: PlayerSchema,
  GameRooms: GameRoomSchema,
  NPCs: NPCSchema,
  GameSessions: GameSessionSchema,
  Items: ItemSchema
};

// Function to get schema by table name
export function getSchemaByTableName(tableName: string): mongoose.Schema | null {
  return schemaRegistry[tableName] || null;
}

// Function to validate if table name exists
export function isValidTableName(tableName: string): boolean {
  return tableName in schemaRegistry;
}

// Function to get all available table names
export function getAvailableTableNames(): string[] {
  return Object.keys(schemaRegistry);
}

// Export individual schemas for direct use
export {
  UserSchema,
  OrganizationSchema,
  PlayerSchema,
  GameRoomSchema,
  NPCSchema,
  GameSessionSchema,
  ItemSchema
};