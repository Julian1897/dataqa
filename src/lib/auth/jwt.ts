import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from '../redis';

// JWT配置
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = 7 * 24 * 60 * 60; // 7天
const REFRESH_TOKEN_EXPIRES_IN = 30 * 24 * 60 * 60; // 30天

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
  subscriptionPlan?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface RefreshTokenPayload {
  userId: string;
  tokenVersion: string;
  sessionId: string;
}

// JWT工具类
export class JWTUtils {
  // 生成访问令牌
  static generateAccessToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      type: 'access',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + JWT_EXPIRES_IN,
    };

    return jwt.sign(payload, JWT_SECRET);
  }

  // 生成刷新令牌
  static generateRefreshToken(userId: string): { payload: RefreshTokenPayload; token: string } {
    const payload: RefreshTokenPayload = {
      userId,
      tokenVersion: uuidv4(),
      sessionId: uuidv4(),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    });

    return {
      payload,
      token,
    };
  }

  // 验证访问令牌
  static verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid access token');
    }
  }

  // 验证刷新令牌
  static verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as RefreshTokenPayload;
      return decoded;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  // 解码令牌（不验证）
  static decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      throw new Error('Invalid token format');
    }
  }

  // 生成令牌对
  static async generateTokens(user: User): Promise<AuthTokens> {
    const accessToken = JWTUtils.generateAccessToken(user);
    const refreshTokenData = JWTUtils.generateRefreshToken(user.id);

    // 将刷新令牌存储到Redis
    await RedisService.set(
      `refresh_token:${refreshTokenData.payload.userId}:${refreshTokenData.payload.tokenVersion}`,
      refreshTokenData.token,
      REFRESH_TOKEN_EXPIRES_IN
    );

    return {
      accessToken,
      refreshToken: refreshTokenData.token,
      expiresIn: JWT_EXPIRES_IN,
      tokenType: 'Bearer',
    };
  }

  // 刷新访问令牌
  static async refreshAccessToken(refreshToken: string): Promise<AuthTokens> {
    const payload = JWTUtils.verifyRefreshToken(refreshToken);

    // 检查Redis中是否存在有效的刷新令牌
    const storedToken = await RedisService.get(
      `refresh_token:${payload.userId}:${payload.tokenVersion}`
    );

    if (!storedToken || storedToken !== refreshToken) {
      throw new Error('Invalid or expired refresh token');
    }

    // 从Redis获取用户信息
    const user = await RedisService.getObject(`user:${payload.userId}`);
    if (!user) {
      throw new UserNotFoundError('User not found');
    }

    // 生成新的令牌对
    const newTokens = JWTUtils.generateTokens(user);

    // 使旧的刷新令牌失效
    await RedisService.del(`refresh_token:${payload.userId}:${payload.tokenVersion}`);

    return newTokens;
  }

  // 撤销令牌
  static async revokeRefreshToken(refreshToken: string): Promise<void> {
    try {
      const payload = JWTUtils.verifyRefreshToken(refreshToken);
      await RedisService.del(`refresh_token:${payload.userId}:${payload.tokenVersion}`);
    } catch (error) {
      // 如果令牌格式错误，无需特殊处理
      console.log('Invalid refresh token, skipping revocation');
    }
  }

  // 撤销用户所有令牌
  static async revokeAllUserTokens(userId: string): Promise<void> {
    const pattern = `refresh_token:${userId}:*`;
    const keys = await RedisService.keys(pattern);

    for (const key of keys) {
      await RedisService.del(key);
    }
  }

  // 检查令牌是否在黑名单中
  static async isTokenBlacklisted(token: string): Promise<boolean> {
    const jti = JWTUtils.decodeToken(token)?.jti;
    if (!jti) return false;

    const exists = await RedisService.exists(`blacklist:${jti}`);
    return exists;
  }

  // 将令牌加入黑名单
  static async blacklistToken(token: string, ttl: number = 24 * 60 * 60): Promise<void> {
    try {
      const decoded = JWTUtils.decodeToken(token);
      const jti = decoded?.jti || decoded?.sub;

      if (jti) {
        await RedisService.set(`blacklist:${jti}`, '1', ttl);
      }
    } catch (error) {
      console.log('Failed to blacklist token:', error);
    }
  }
}

// 自定义错误类
export class UserNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserNotFoundError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}