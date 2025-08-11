import { Elysia } from "elysia";
import { JWTService } from "../utils/jwt";
import gameSearchService from "../services/search.service";
import { getSchemaByTableName } from "../models";
import { ElysiaContext } from "../types/common";
import mongoose from "mongoose";

// Simple password hashing (in production, use bcrypt)
function hashPassword(password: string): string {
  return Buffer.from(password).toString('base64');
}

function comparePassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export const authRoutes = (app: Elysia) => {
  // User Registration
  app.post("/auth/register", async ({ body }: ElysiaContext) => {
    const schema = getSchemaByTableName("Users");
    if (!schema) return { success: false, error: "Users schema not found" };

    try {
      const { username, email, password, organizationId } = body;

      if (!username || !email || !password) {
        return { success: false, error: "Username, email, and password are required" };
      }

      // Check if user already exists
      const existingUser = await gameSearchService.searchResource(
        "ai-dungeon-arena",
        "Users",
        schema,
        {
          filter: {
            $or: [{ username }, { email }]
          }
        }
      );

      if (existingUser.success && existingUser.data.length > 0) {
        return { success: false, error: "User with this username or email already exists" };
      }

      // Create new user
      const userData = {
        username,
        email,
        passwordHash: hashPassword(password),
        profile: {
          avatar: "",
          displayName: username,
          bio: ""
        },
        gameStats: {
          level: 1,
          totalExperience: 0,
          gamesPlayed: 0,
          gamesWon: 0,
          totalPlayTime: 0,
          achievements: []
        },
        preferences: {
          theme: 'dark',
          notifications: true,
          autoJoinRooms: false,
          preferredClass: 'warrior'
        },
        organizationId: organizationId ? new mongoose.Types.ObjectId(organizationId) : undefined,
        isActive: true,
        lastLogin: new Date()
      };

      const result = await gameSearchService.createResource(
        "ai-dungeon-arena",
        "Users",
        userData,
        schema
      );

      if (!result.success) {
        return { success: false, error: "Failed to create user" };
      }

      // Generate JWT token
      const token = JWTService.generateToken({
        userId: result.data._id.toString(),
        username: result.data.username,
        organizationId: organizationId || undefined,
        role: "player",
        permissions: ["play_game", "create_rooms", "join_rooms"]
      });

      const refreshToken = JWTService.generateRefreshToken({
        userId: result.data._id.toString(),
        username: result.data.username,
        organizationId: organizationId || undefined
      });

      return {
        success: true,
        data: {
          user: {
            id: result.data._id,
            username: result.data.username,
            email: result.data.email,
            profile: result.data.profile,
            gameStats: result.data.gameStats,
            preferences: result.data.preferences
          },
          token,
          refreshToken
        }
      };
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, error: "Failed to register user" };
    }
  });

  // User Login
  app.post("/auth/login", async ({ body }: ElysiaContext) => {
    const schema = getSchemaByTableName("Users");
    if (!schema) return { success: false, error: "Users schema not found" };

    try {
      const { username, email, password } = body;

      if ((!username && !email) || !password) {
        return { success: false, error: "Username/email and password are required" };
      }

      // Find user by username or email
      const userResult = await gameSearchService.searchResource(
        "ai-dungeon-arena",
        "Users",
        schema,
        {
          filter: {
            $or: [
              { username: username || "" },
              { email: email || "" }
            ],
            isActive: true
          }
        }
      );

      if (!userResult.success || userResult.data.length === 0) {
        return { success: false, error: "Invalid credentials" };
      }

      const user = userResult.data[0];

      // Verify password
      if (!comparePassword(password, user.passwordHash)) {
        return { success: false, error: "Invalid credentials" };
      }

      // Update last login
      await gameSearchService.updateResource(
        "ai-dungeon-arena",
        "Users",
        schema,
        { id: user._id.toString() },
        { $set: { lastLogin: new Date() } }
      );

      // Generate JWT token
      const token = JWTService.generateToken({
        userId: user._id.toString(),
        username: user.username,
        organizationId: user.organizationId?.toString(),
        role: "player",
        permissions: ["play_game", "create_rooms", "join_rooms"]
      });

      const refreshToken = JWTService.generateRefreshToken({
        userId: user._id.toString(),
        username: user.username,
        organizationId: user.organizationId?.toString()
      });

      return {
        success: true,
        data: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            profile: user.profile,
            gameStats: user.gameStats,
            preferences: user.preferences
          },
          token,
          refreshToken
        }
      };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Failed to login" };
    }
  });

  // Refresh Token
  app.post("/auth/refresh", async ({ body }: ElysiaContext) => {
    try {
      const { refreshToken } = body;

      if (!refreshToken) {
        return { success: false, error: "Refresh token is required" };
      }

      const newAccessToken = JWTService.generateAccessTokenFromRefresh(refreshToken);

      if (!newAccessToken) {
        return { success: false, error: "Invalid or expired refresh token" };
      }

      return {
        success: true,
        data: {
          token: newAccessToken
        }
      };
    } catch (error) {
      console.error("Token refresh error:", error);
      return { success: false, error: "Failed to refresh token" };
    }
  });

  // Verify Token
  app.post("/auth/verify", async ({ body, headers }: ElysiaContext) => {
    try {
      const token = body.token || JWTService.extractTokenFromHeader(headers.authorization);

      if (!token) {
        return { success: false, error: "Token is required" };
      }

      const payload = JWTService.verifyToken(token);

      if (!payload) {
        return { success: false, error: "Invalid or expired token" };
      }

      return {
        success: true,
        data: {
          valid: true,
          payload
        }
      };
    } catch (error) {
      console.error("Token verification error:", error);
      return { success: false, error: "Failed to verify token" };
    }
  });

  // Get Current User
  app.get("/auth/me", async ({ headers }: ElysiaContext) => {
    const schema = getSchemaByTableName("Users");
    if (!schema) return { success: false, error: "Users schema not found" };

    try {
      const token = JWTService.extractTokenFromHeader(headers.authorization);

      if (!token) {
        return { success: false, error: "Authorization token is required" };
      }

      const payload = JWTService.verifyToken(token);

      if (!payload) {
        return { success: false, error: "Invalid or expired token" };
      }

      // Get user details
      const userResult = await gameSearchService.getResource(
        "ai-dungeon-arena",
        "Users",
        schema,
        { id: payload.userId }
      );

      if (!userResult.success) {
        return { success: false, error: "User not found" };
      }

      const user = userResult.data;

      return {
        success: true,
        data: {
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            profile: user.profile,
            gameStats: user.gameStats,
            preferences: user.preferences,
            organizationId: user.organizationId,
            lastLogin: user.lastLogin
          }
        }
      };
    } catch (error) {
      console.error("Get current user error:", error);
      return { success: false, error: "Failed to get user information" };
    }
  });

  // Update User Profile
  app.patch("/auth/profile", async ({ body, headers }: ElysiaContext) => {
    const schema = getSchemaByTableName("Users");
    if (!schema) return { success: false, error: "Users schema not found" };

    try {
      const token = JWTService.extractTokenFromHeader(headers.authorization);

      if (!token) {
        return { success: false, error: "Authorization token is required" };
      }

      const payload = JWTService.verifyToken(token);

      if (!payload) {
        return { success: false, error: "Invalid or expired token" };
      }

      // Prepare update data
      const updateData: any = {};
      
      if (body.profile) {
        Object.keys(body.profile).forEach(key => {
          updateData[`profile.${key}`] = body.profile[key];
        });
      }

      if (body.preferences) {
        Object.keys(body.preferences).forEach(key => {
          updateData[`preferences.${key}`] = body.preferences[key];
        });
      }

      if (Object.keys(updateData).length === 0) {
        return { success: false, error: "No valid update data provided" };
      }

      // Update user
      const result = await gameSearchService.updateResource(
        "ai-dungeon-arena",
        "Users",
        schema,
        { id: payload.userId },
        { $set: updateData }
      );

      return result;
    } catch (error) {
      console.error("Update profile error:", error);
      return { success: false, error: "Failed to update profile" };
    }
  });

  // Logout (invalidate token on client side)
  app.post("/auth/logout", async (): Promise<any> => {
    // In a full implementation, you might want to blacklist the token
    return {
      success: true,
      message: "Logged out successfully"
    };
  });

  return app;
};