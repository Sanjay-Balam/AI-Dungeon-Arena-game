import { JWTService } from "./jwt";
import { ElysiaContext } from "../types/common";

export interface AuthenticatedContext extends ElysiaContext {
  store: {
    success: boolean;
    user?: {
      userId: string;
      username: string;
      organizationId?: string;
      role?: string;
      permissions?: string[];
      isTabletUser?: boolean;
      database?: string;
    };
  };
}

export class AuthMiddleware {
  // Standard authentication middleware
  static async authenticate(context: ElysiaContext): Promise<boolean> {
    try {
      const token = JWTService.extractTokenFromHeader(context.headers.authorization);

      if (!token) {
        context.store = { success: false };
        return false;
      }

      const payload = JWTService.verifyToken(token);

      if (!payload) {
        context.store = { success: false };
        return false;
      }

      context.store = {
        success: true,
        user: {
          userId: payload.userId,
          username: payload.username,
          organizationId: payload.organizationId,
          role: payload.role,
          permissions: payload.permissions,
          isTabletUser: payload.isTabletUser || false
        }
      };

      return true;
    } catch (error) {
      console.error("Authentication error:", error);
      context.store = { success: false };
      return false;
    }
  }

  // Tablet authentication middleware
  static async authenticateTablet(context: ElysiaContext): Promise<boolean> {
    try {
      const token = JWTService.extractTokenFromHeader(context.headers.authorization);

      if (!token) {
        context.store = { success: false };
        return false;
      }

      const payload = JWTService.verifyTabletToken(token);

      if (!payload) {
        context.store = { success: false };
        return false;
      }

      context.store = {
        success: true,
        user: {
          userId: payload.userId,
          username: payload.username,
          organizationId: payload.organizationId,
          role: payload.role,
          permissions: payload.permissions,
          isTabletUser: true,
          database: payload.database
        }
      };

      return true;
    } catch (error) {
      console.error("Tablet authentication error:", error);
      context.store = { success: false };
      return false;
    }
  }

  // Permission-based authorization
  static hasPermission(context: AuthenticatedContext, permission: string): boolean {
    const user = context.store.user;
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  }

  // Role-based authorization
  static hasRole(context: AuthenticatedContext, role: string): boolean {
    const user = context.store.user;
    if (!user || !user.role) return false;
    return user.role === role;
  }

  // Check if user is admin
  static isAdmin(context: AuthenticatedContext): boolean {
    return this.hasRole(context, 'admin') || this.hasRole(context, 'super_admin');
  }

  // Check if user belongs to organization
  static belongsToOrganization(context: AuthenticatedContext, organizationId: string): boolean {
    const user = context.store.user;
    if (!user || !user.organizationId) return false;
    return user.organizationId === organizationId;
  }

  // Middleware factory for required permissions
  static requirePermission(permission: string) {
    return async (context: ElysiaContext): Promise<boolean> => {
      const authenticated = await this.authenticate(context);
      if (!authenticated) return false;

      return this.hasPermission(context as AuthenticatedContext, permission);
    };
  }

  // Middleware factory for required roles
  static requireRole(role: string) {
    return async (context: ElysiaContext): Promise<boolean> => {
      const authenticated = await this.authenticate(context);
      if (!authenticated) return false;

      return this.hasRole(context as AuthenticatedContext, role);
    };
  }

  // Middleware for optional authentication (doesn't fail if not authenticated)
  static async optionalAuthenticate(context: ElysiaContext): Promise<boolean> {
    try {
      const token = JWTService.extractTokenFromHeader(context.headers.authorization);

      if (!token) {
        context.store = { success: true, user: undefined };
        return true;
      }

      const payload = JWTService.verifyToken(token);

      if (!payload) {
        context.store = { success: true, user: undefined };
        return true;
      }

      context.store = {
        success: true,
        user: {
          userId: payload.userId,
          username: payload.username,
          organizationId: payload.organizationId,
          role: payload.role,
          permissions: payload.permissions,
          isTabletUser: payload.isTabletUser || false
        }
      };

      return true;
    } catch (error) {
      console.error("Optional authentication error:", error);
      context.store = { success: true, user: undefined };
      return true;
    }
  }
}

// Convenience functions
export const authenticate = AuthMiddleware.authenticate.bind(AuthMiddleware);
export const authenticateTablet = AuthMiddleware.authenticateTablet.bind(AuthMiddleware);
export const optionalAuthenticate = AuthMiddleware.optionalAuthenticate.bind(AuthMiddleware);
export const requirePermission = AuthMiddleware.requirePermission.bind(AuthMiddleware);
export const requireRole = AuthMiddleware.requireRole.bind(AuthMiddleware);
export const hasPermission = AuthMiddleware.hasPermission.bind(AuthMiddleware);
export const hasRole = AuthMiddleware.hasRole.bind(AuthMiddleware);
export const isAdmin = AuthMiddleware.isAdmin.bind(AuthMiddleware);
export const belongsToOrganization = AuthMiddleware.belongsToOrganization.bind(AuthMiddleware);