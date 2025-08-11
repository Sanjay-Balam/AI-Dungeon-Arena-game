import { Elysia } from "elysia";
import gameSearchService from "../services/search.service";
import { getSchemaByTableName } from "../models";
import { ElysiaContext } from "../types/common";
import mongoose from "mongoose";

export const gameRoutes = (app: Elysia) => {
  // Room Management Routes
  app.post("/game/:database/rooms/create", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameRooms");
    if (!schema) return { success: false, error: "GameRooms schema not found" };

    try {
      const roomData = {
        ...body,
        gameState: { 
          phase: 'lobby', 
          turn: 0, 
          round: 1,
          events: []
        },
        dungeonSeed: Math.random().toString(36).substring(2, 15),
        currentPlayers: [],
        spectators: [],
        chat: [],
        statistics: {
          totalTurns: 0,
          totalCombats: 0,
          totalDamageDealt: 0,
          totalHealingDone: 0,
          itemsFound: 0,
          trapsTriggered: 0,
          npcsKilled: 0,
          playersRevived: 0,
          averageTurnTime: 0
        }
      };
      
      return await gameSearchService.createResource(params.database, "GameRooms", roomData, schema);
    } catch (error) {
      console.error("Error creating game room:", error);
      return { success: false, error: "Failed to create game room" };
    }
  });

  app.post("/game/:database/rooms/join/:roomId", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameRooms");
    if (!schema) return { success: false, error: "GameRooms schema not found" };

    try {
      const { playerId } = body;
      
      return await gameSearchService.updateResource(
        params.database, 
        "GameRooms", 
        schema,
        { id: params.roomId },
        { $addToSet: { currentPlayers: new mongoose.Types.ObjectId(playerId) } }
      );
    } catch (error) {
      console.error("Error joining room:", error);
      return { success: false, error: "Failed to join room" };
    }
  });

  app.post("/game/:database/rooms/leave/:roomId", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameRooms");
    if (!schema) return { success: false, error: "GameRooms schema not found" };

    try {
      const { playerId } = body;
      
      return await gameSearchService.updateResource(
        params.database, 
        "GameRooms", 
        schema,
        { id: params.roomId },
        { $pull: { currentPlayers: new mongoose.Types.ObjectId(playerId) } }
      );
    } catch (error) {
      console.error("Error leaving room:", error);
      return { success: false, error: "Failed to leave room" };
    }
  });

  // Player Management Routes
  app.post("/game/:database/players/create", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("Players");
    if (!schema) return { success: false, error: "Players schema not found" };

    try {
      const playerData = {
        ...body,
        stats: {
          health: 100,
          maxHealth: 100,
          mana: 50,
          maxMana: 50,
          strength: 10,
          intelligence: 10,
          dexterity: 10,
          constitution: 10,
          ...body.stats
        },
        position: {
          x: 0,
          y: 0,
          ...body.position
        },
        inventory: [],
        equipment: {},
        activeEffects: [],
        skills: [],
        achievements: [],
        sessionStats: {
          damageDealt: 0,
          damageTaken: 0,
          healingDone: 0,
          killCount: 0,
          itemsFound: 0,
          npcsInteracted: 0
        }
      };
      
      return await gameSearchService.createResource(params.database, "Players", playerData, schema);
    } catch (error) {
      console.error("Error creating player:", error);
      return { success: false, error: "Failed to create player" };
    }
  });

  app.patch("/game/:database/players/:playerId/move", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("Players");
    if (!schema) return { success: false, error: "Players schema not found" };

    try {
      const { x, y, roomId } = body;
      const updateData: any = { 
        "position.x": x, 
        "position.y": y, 
        lastActive: new Date(),
        lastAction: new Date()
      };
      
      if (roomId) {
        updateData["position.roomId"] = new mongoose.Types.ObjectId(roomId);
      }
      
      return await gameSearchService.updateResource(
        params.database,
        "Players",
        schema,
        { id: params.playerId },
        { $set: updateData }
      );
    } catch (error) {
      console.error("Error moving player:", error);
      return { success: false, error: "Failed to move player" };
    }
  });

  app.patch("/game/:database/players/:playerId/updateStats", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("Players");
    if (!schema) return { success: false, error: "Players schema not found" };

    try {
      const updateData: any = {};
      
      // Allow updating specific stats
      Object.keys(body).forEach(key => {
        if (key.startsWith('stats.')) {
          updateData[key] = body[key];
        }
      });
      
      updateData.lastAction = new Date();
      
      return await gameSearchService.updateResource(
        params.database,
        "Players",
        schema,
        { id: params.playerId },
        { $set: updateData }
      );
    } catch (error) {
      console.error("Error updating player stats:", error);
      return { success: false, error: "Failed to update player stats" };
    }
  });

  // NPC Management Routes
  app.post("/game/:database/npcs/create", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("NPCs");
    if (!schema) return { success: false, error: "NPCs schema not found" };

    try {
      const npcData = {
        ...body,
        aiPersonality: {
          aggressiveness: 0.5,
          intelligence: 0.5,
          helpfulness: 0.5,
          chattiness: 0.5,
          memory: 0.7,
          loyalty: 0.5,
          greed: 0.3,
          curiosity: 0.5,
          ...body.aiPersonality
        },
        behavior: {
          state: 'idle',
          patrolRoute: [],
          currentPatrolIndex: 0,
          alertRadius: 3,
          aggroRadius: 2,
          fleeThreshold: 0.2,
          lastAction: new Date(),
          lastMovement: new Date(),
          allies: [],
          enemies: [],
          ...body.behavior
        },
        memory: [],
        inventory: [],
        abilities: [],
        activeEffects: [],
        quests: []
      };
      
      return await gameSearchService.createResource(params.database, "NPCs", npcData, schema);
    } catch (error) {
      console.error("Error creating NPC:", error);
      return { success: false, error: "Failed to create NPC" };
    }
  });

  app.post("/game/:database/npcs/:npcId/interact", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("NPCs");
    if (!schema) return { success: false, error: "NPCs schema not found" };

    try {
      const { playerId, message, interactionType = 'dialogue' } = body;
      
      const interaction = {
        type: interactionType,
        message,
        timestamp: new Date(),
        context: body.context || {},
        sentiment: body.sentiment || 'neutral',
        importance: body.importance || 1
      };
      
      // Add interaction to NPC memory
      return await gameSearchService.updateResource(
        params.database,
        "NPCs",
        schema,
        { id: params.npcId },
        { 
          $push: { 
            "memory.$[elem].interactions": interaction 
          }
        }
      );
    } catch (error) {
      console.error("Error adding NPC interaction:", error);
      return { success: false, error: "Failed to add NPC interaction" };
    }
  });

  // Game Session Management Routes
  app.post("/game/:database/sessions/create", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameSessions");
    if (!schema) return { success: false, error: "GameSessions schema not found" };

    try {
      const sessionData = {
        ...body,
        sessionId: new mongoose.Types.ObjectId().toHexString(),
        status: 'active',
        statistics: {
          totalTurns: 0,
          totalActions: 0,
          totalCombats: 0,
          totalDamageDealt: 0,
          totalDamageTaken: 0,
          totalHealingDone: 0,
          itemsFound: 0,
          itemsUsed: 0,
          npcsInteracted: 0,
          npcsKilled: 0,
          playersRevived: 0,
          trapsTriggered: 0,
          trapsDisarmed: 0,
          secretsFound: 0,
          questsCompleted: 0,
          floorsCompleted: 0,
          averageTurnTime: 0,
          longestTurn: 0,
          shortestTurn: 0
        },
        logs: [],
        aiDecisions: [],
        chatHistory: [],
        playerActions: [],
        performance: {
          errorCount: 0,
          warningCount: 0,
          networkLatency: []
        }
      };
      
      return await gameSearchService.createResource(params.database, "GameSessions", sessionData, schema);
    } catch (error) {
      console.error("Error creating game session:", error);
      return { success: false, error: "Failed to create game session" };
    }
  });

  app.post("/game/:database/sessions/:sessionId/log", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameSessions");
    if (!schema) return { success: false, error: "GameSessions schema not found" };

    try {
      const logEntry = {
        ...body,
        id: new mongoose.Types.ObjectId().toHexString(),
        timestamp: new Date()
      };
      
      return await gameSearchService.updateResource(
        params.database,
        "GameSessions",
        schema,
        { id: params.sessionId },
        { 
          $push: { logs: logEntry },
          $inc: { "statistics.totalActions": 1 }
        }
      );
    } catch (error) {
      console.error("Error adding session log:", error);
      return { success: false, error: "Failed to add session log" };
    }
  });

  // Advanced Game Queries
  app.post("/game/:database/rooms/search", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("GameRooms");
    if (!schema) return { success: false, error: "GameRooms schema not found" };

    try {
      const pipeline = [
        { $match: body.filter || {} },
        {
          $lookup: {
            from: "Players",
            localField: "currentPlayers",
            foreignField: "_id",
            as: "playerDetails"
          }
        },
        {
          $lookup: {
            from: "NPCs",
            localField: "dungeon.npcs",
            foreignField: "_id",
            as: "npcDetails"
          }
        },
        { $sort: body.sort || { createdAt: -1 } },
        { $limit: body.limit || 50 }
      ];
      
      return await gameSearchService.directAggregation(params.database, "GameRooms", schema, pipeline);
    } catch (error) {
      console.error("Error searching rooms:", error);
      return { success: false, error: "Failed to search rooms" };
    }
  });

  app.post("/game/:database/analytics/player-stats", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) return { success: false, error: "Unauthorized" };
    
    const schema = getSchemaByTableName("Players");
    if (!schema) return { success: false, error: "Players schema not found" };

    try {
      const pipeline = [
        { $match: { userId: new mongoose.Types.ObjectId(body.userId) } },
        {
          $lookup: {
            from: "GameSessions",
            localField: "_id",
            foreignField: "players.playerId",
            as: "sessions"
          }
        },
        {
          $addFields: {
            totalGames: { $size: "$sessions" },
            completedGames: {
              $size: {
                $filter: {
                  input: "$sessions",
                  cond: { $eq: ["$$this.status", "completed"] }
                }
              }
            }
          }
        },
        {
          $project: {
            name: 1,
            class: 1,
            level: 1,
            experience: 1,
            achievements: 1,
            totalGames: 1,
            completedGames: 1,
            sessionStats: 1,
            winRate: {
              $cond: [
                { $gt: ["$totalGames", 0] },
                { $divide: ["$completedGames", "$totalGames"] },
                0
              ]
            }
          }
        }
      ];
      
      return await gameSearchService.directAggregation(params.database, "Players", schema, pipeline);
    } catch (error) {
      console.error("Error getting player analytics:", error);
      return { success: false, error: "Failed to get player analytics" };
    }
  });

  return app;
};