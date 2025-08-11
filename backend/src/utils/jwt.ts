import jwt from "jsonwebtoken";

export interface JWTPayload {
  userId: string;
  username: string;
  organizationId?: string;
  role?: string;
  permissions?: string[];
  isTabletUser?: boolean;
  database?: string;
  exp?: number;
  iat?: number;
}

export interface TabletUserPayload extends JWTPayload {
  deviceName: string;
  clinicId: string;
  isTabletUser: true;
  database: string;
}

export class JWTService {
  private static readonly JWT_SECRET = process.env.JWT_SECRET || "default-secret-key";
  private static readonly TABLET_JWT_SECRET = process.env.JWT_SECRET_FOR_TABLET_USER || "default-tablet-secret";
  private static readonly DEFAULT_EXPIRY = "7d";

  // Generate standard JWT token
  static generateToken(payload: Omit<JWTPayload, 'exp' | 'iat'>, expiresIn: string = this.DEFAULT_EXPIRY): string {
    return jwt.sign(payload, this.JWT_SECRET, { expiresIn });
  }

  // Generate tablet user JWT token
  static generateTabletToken(payload: Omit<TabletUserPayload, 'exp' | 'iat'>, expiresIn: string = this.DEFAULT_EXPIRY): string {
    return jwt.sign(payload, this.TABLET_JWT_SECRET, { expiresIn });
  }

  // Verify standard JWT token
  static verifyToken(token: string): JWTPayload | null {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as JWTPayload;
      return decoded;
    } catch (error) {
      console.error("JWT verification failed:", error);
      return null;
    }
  }

  // Verify tablet JWT token
  static verifyTabletToken(token: string): TabletUserPayload | null {
    try {
      const decoded = jwt.verify(token, this.TABLET_JWT_SECRET) as TabletUserPayload;
      return decoded;
    } catch (error) {
      console.error("Tablet JWT verification failed:", error);
      return null;
    }
  }

  // Extract token from Authorization header
  static extractTokenFromHeader(authHeader?: string): string | null {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }
    
    return parts[1];
  }

  // Decode token without verification (for debugging)
  static decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      console.error("JWT decode failed:", error);
      return null;
    }
  }

  // Check if token is expired
  static isTokenExpired(token: string): boolean {
    try {
      const decoded = jwt.decode(token) as any;
      if (!decoded || !decoded.exp) return true;
      
      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  // Generate refresh token
  static generateRefreshToken(payload: Omit<JWTPayload, 'exp' | 'iat'>): string {
    return jwt.sign(payload, this.JWT_SECRET, { expiresIn: "30d" });
  }

  // Generate access token from refresh token
  static generateAccessTokenFromRefresh(refreshToken: string): string | null {
    try {
      const decoded = jwt.verify(refreshToken, this.JWT_SECRET) as JWTPayload;
      
      // Create new access token with updated expiry
      const { exp, iat, ...payload } = decoded;
      return this.generateToken(payload, "1h");
    } catch (error) {
      console.error("Refresh token verification failed:", error);
      return null;
    }
  }
}

// Utility functions for backward compatibility
export const generateToken = JWTService.generateToken.bind(JWTService);
export const generateTabletToken = JWTService.generateTabletToken.bind(JWTService);
export const verifyToken = JWTService.verifyToken.bind(JWTService);
export const verifyTabletToken = JWTService.verifyTabletToken.bind(JWTService);
export const extractTokenFromHeader = JWTService.extractTokenFromHeader.bind(JWTService);
export const isTokenExpired = JWTService.isTokenExpired.bind(JWTService);