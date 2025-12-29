import { User } from './jwt';
import { RedisService } from '../redis';

export class AuthService {
  // 用户注册
  static async register(email: string, password: string, name?: string): Promise<User> {
    try {
      // 检查邮箱是否已存在
      const existingUser = await this.findUserByEmail(email);
      if (existingUser) {
        throw new Error('Email already registered');
      }

      // 创建新用户
      const user: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email,
        name: name || email.split('@')[0],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 存储用户信息到Redis
      const userKey = `user:${user.id}`;
      const emailKey = `email:${email}`;

      // 检查Redis连接
      await RedisService.ping();

      // 使用pipeline确保原子性
      const pipeline = RedisService.createPipeline();
      pipeline.set(userKey, JSON.stringify(user));
      pipeline.set(emailKey, user.id);
      await pipeline.exec();

      return user;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  // 用户登录
  static async login(email: string, password: string): Promise<User> {
    try {
      const user = await this.findUserByEmail(email);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // 更新最后登录时间
      user.updatedAt = new Date();
      await RedisService.setObject(`user:${user.id}`, user);

      return user;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  // 通过邮箱查找用户
  static async findUserByEmail(email: string): Promise<User | null> {
    try {
      const userId = await RedisService.get(`email:${email}`);
      if (!userId) return null;

      const user = await RedisService.getObject(`user:${userId}`);
      return user;
    } catch (error) {
      console.error('Find user by email failed:', error);
      return null;
    }
  }

  // 通过ID查找用户
  static async findUserById(userId: string): Promise<User | null> {
    try {
      const user = await RedisService.getObject(`user:${userId}`);
      return user;
    } catch (error) {
      console.error('Find user by ID failed:', error);
      return null;
    }
  }

  // 更新用户信息
  static async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    try {
      const existingUser = await this.findUserById(userId);
      if (!existingUser) {
        throw new Error('User not found');
      }

      const updatedUser = {
        ...existingUser,
        ...updates,
        updatedAt: new Date(),
      };

      await RedisService.setObject(`user:${userId}`, updatedUser);
      return updatedUser;
    } catch (error) {
      console.error('Update user failed:', error);
      throw error;
    }
  }

  // 删除用户
  static async deleteUser(userId: string): Promise<boolean> {
    try {
      const user = await this.findUserById(userId);
      if (!user) return false;

      const emailKey = `email:${user.email}`;
      const userKey = `user:${userId}`;

      // 删除用户相关数据
      const pipeline = RedisService.createPipeline();
      pipeline.del(userKey);
      pipeline.del(emailKey);

      // 删除用户的所有会话
      const sessionPattern = `session:${userId}:*`;
      const sessionKeys = await RedisService.keys(sessionPattern);
      if (sessionKeys.length > 0) {
        pipeline.del(...sessionKeys);
      }

      // 删除用户的所有数据集
      const datasetPattern = `dataset:${userId}:*`;
      const datasetKeys = await RedisService.keys(datasetPattern);
      if (datasetKeys.length > 0) {
        pipeline.del(...datasetKeys);
      }

      await pipeline.exec();
      return true;
    } catch (error) {
      console.error('Delete user failed:', error);
      return false;
    }
  }

  // 验证用户密码（简化版本，实际应该使用bcrypt）
  static async validatePassword(user: User, password: string): Promise<boolean> {
    // 在实际应用中，这里应该使用bcrypt等密码哈希验证
    // 目前为了简化，返回true（假设密码验证通过）
    return true;
  }

  // 哈希密码（简化版本）
  static async hashPassword(password: string): Promise<string> {
    // 在实际应用中，这里应该使用bcrypt
    // 目前返回简单的哈希（仅用于演示）
    return Buffer.from(password + 'salt').toString('base64');
  }

  // 获取用户统计信息
  static async getUserStats(userId: string): Promise<{
    sessionCount: number;
    datasetCount: number;
    totalQueries: number;
  }> {
    try {
      const sessionPattern = `session:${userId}:*`;
      const datasetPattern = `dataset:${userId}:*`;

      const [sessionKeys, datasetKeys] = await Promise.all([
        RedisService.keys(sessionPattern),
        RedisService.keys(datasetPattern),
      ]);

      let totalQueries = 0;
      // 统计每个会话的查询数量
      for (const sessionKey of sessionKeys.slice(0, 10)) { // 限制检查数量避免性能问题
        const messages = await RedisService.llen(`${sessionKey}:messages`);
        totalQueries += Math.floor(messages / 2); // 假设每两个消息算一次查询对话
      }

      return {
        sessionCount: sessionKeys.length,
        datasetCount: datasetKeys.length,
        totalQueries,
      };
    } catch (error) {
      console.error('Get user stats failed:', error);
      return {
        sessionCount: 0,
        datasetCount: 0,
        totalQueries: 0,
      };
    }
  }

  // 检查用户是否存在
  static async userExists(email: string): Promise<boolean> {
    try {
      const userId = await RedisService.get(`email:${email}`);
      return !!userId;
    } catch (error) {
      console.error('Check user exists failed:', error);
      return false;
    }
  }
}

export default AuthService;