import { RedisService } from '../redis';
import { v4 as uuidv4 } from 'uuid';

export interface Session {
  id: string;
  userId: string;
  title: string;
  dataSchema?: DataSchema;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  isActive: boolean;
}

export interface DataSchema {
  columns: ColumnInfo[];
  rowCount: number;
  fileSize: number;
  fileName: string;
  fileType: string;
  dataSample?: any[]; // 数据样本（前1000行）
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  nullable: boolean;
  uniqueCount: number;
  missingCount: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  metadata?: {
    queryType?: string;
    visualizations?: string[];
    insights?: string[];
    processingTime?: number;
  };
}

export class SessionService {
  // 创建新会话
  static async createSession(userId: string, title?: string): Promise<Session> {
    const session: Session = {
      id: uuidv4(),
      userId,
      title: title || `会话 ${new Date().toLocaleString('zh-CN')}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
      isActive: true,
    };

    const sessionKey = `session:${session.id}`;
    const userSessionKey = `user:${userId}:sessions`;

    // 使用pipeline确保原子性
    const pipeline = RedisService.createPipeline();
    pipeline.set(sessionKey, JSON.stringify(session));
    pipeline.rpush(userSessionKey, session.id);
    pipeline.expire(sessionKey, 30 * 24 * 60 * 60); // 30天过期

    await pipeline.exec();

    return session;
  }

  // 获取会话详情
  static async getSession(sessionId: string): Promise<Session | null> {
    try {
      const sessionKey = `session:${sessionId}`;
      const session = await RedisService.getObject(sessionKey);
      return session;
    } catch (error) {
      console.error('Get session failed:', error);
      return null;
    }
  }

  // 获取用户的所有会话
  static async getUserSessions(userId: string, limit: number = 20): Promise<Session[]> {
    try {
      const userSessionKey = `user:${userId}:sessions`;
      const sessionIds = await RedisService.lrange(userSessionKey, 0, limit - 1);

      if (!sessionIds.length) return [];

      // 批量获取会话信息
      const sessionKeys = sessionIds.map(id => `session:${id}`);
      const sessions = await Promise.all(
        sessionKeys.map(key => RedisService.getObject(key))
      );

      return sessions.filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt);
    } catch (error) {
      console.error('Get user sessions failed:', error);
      return [];
    }
  }

  // 更新会话信息
  static async updateSession(sessionId: string, updates: Partial<Session>): Promise<boolean> {
    try {
      const existingSession = await this.getSession(sessionId);
      if (!existingSession) return false;

      const updatedSession = {
        ...existingSession,
        ...updates,
        updatedAt: Date.now(),
      };

      await RedisService.setObject(`session:${sessionId}`, updatedSession);
      return true;
    } catch (error) {
      console.error('Update session failed:', error);
      return false;
    }
  }

  // 设置会话数据架构
  static async setSessionDataSchema(sessionId: string, dataSchema: DataSchema): Promise<boolean> {
    try {
      const session = await this.getSession(sessionId);
      if (!session) return false;

      const updatedSession = {
        ...session,
        dataSchema,
        updatedAt: Date.now(),
      };

      await RedisService.setObject(`session:${sessionId}`, updatedSession);
      return true;
    } catch (error) {
      console.error('Set session data schema failed:', error);
      return false;
    }
  }

  // 删除会话
  static async deleteSession(sessionId: string, userId: string): Promise<boolean> {
    try {
      const session = await this.getSession(sessionId);
      if (!session || session.userId !== userId) return false;

      const sessionKey = `session:${sessionId}`;
      const userSessionKey = `user:${userId}:sessions`;
      const messagesKey = `${sessionKey}:messages`;

      // 删除会话相关数据
      const pipeline = RedisService.createPipeline();
      pipeline.del(sessionKey);
      pipeline.del(messagesKey);
      pipeline.lrem(userSessionKey, 0, sessionId);

      await pipeline.exec();
      return true;
    } catch (error) {
      console.error('Delete session failed:', error);
      return false;
    }
  }

  // 添加消息到会话
  static async addMessage(sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
    const fullMessage: ChatMessage = {
      ...message,
      id: uuidv4(),
      timestamp: Date.now(),
    };

    const messagesKey = `session:${sessionId}:messages`;
    const sessionKey = `session:${sessionId}`;

    // 添加消息并更新会话统计
    const pipeline = RedisService.createPipeline();
    pipeline.rpush(messagesKey, JSON.stringify(fullMessage));
    pipeline.incr(`${sessionKey}:messageCount`);

    await pipeline.exec();

    // 更新会话的修改时间
    await this.updateSession(sessionId, {
      updatedAt: Date.now(),
      messageCount: (await this.getSession(sessionId))?.messageCount || 0,
    });

    return fullMessage;
  }

  // 获取会话消息
  static async getSessionMessages(sessionId: string, limit: number = 100): Promise<ChatMessage[]> {
    try {
      const messagesKey = `session:${sessionId}:messages`;
      const messageStrings = await RedisService.lrange(messagesKey, -limit, -1);

      return messageStrings.map(msgStr => JSON.parse(msgStr));
    } catch (error) {
      console.error('Get session messages failed:', error);
      return [];
    }
  }

  // 获取会话统计信息
  static async getSessionStats(sessionId: string): Promise<{
    messageCount: number;
    userMessageCount: number;
    assistantMessageCount: number;
    lastActivity: number;
  }> {
    try {
      const messages = await this.getSessionMessages(sessionId, 1000); // 限制数量避免性能问题

      const userMessages = messages.filter(msg => msg.role === 'user');
      const assistantMessages = messages.filter(msg => msg.role === 'assistant');
      const lastMessage = messages[messages.length - 1];

      return {
        messageCount: messages.length,
        userMessageCount: userMessages.length,
        assistantMessageCount: assistantMessages.length,
        lastActivity: lastMessage?.timestamp || 0,
      };
    } catch (error) {
      console.error('Get session stats failed:', error);
      return {
        messageCount: 0,
        userMessageCount: 0,
        assistantMessageCount: 0,
        lastActivity: 0,
      };
    }
  }

  // 清理过期会话
  static async cleanupExpiredSessions(daysOld: number = 30): Promise<number> {
    try {
      const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
      const pattern = `session:*`;
      const sessionKeys = await RedisService.keys(pattern);

      let deletedCount = 0;

      for (const sessionKey of sessionKeys) {
        const session = await RedisService.getObject(sessionKey);
        if (session && session.updatedAt < cutoffTime) {
          const sessionId = sessionKey.replace('session:', '');
          await this.deleteSession(sessionId, session.userId);
          deletedCount++;
        }
      }

      return deletedCount;
    } catch (error) {
      console.error('Cleanup expired sessions failed:', error);
      return 0;
    }
  }

  // 搜索用户会话
  static async searchUserSessions(
    userId: string,
    query: string,
    limit: number = 10
  ): Promise<Session[]> {
    try {
      const sessions = await this.getUserSessions(userId, 50); // 获取更多会话进行搜索

      return sessions
        .filter(session =>
          session.title.toLowerCase().includes(query.toLowerCase()) ||
          (session.dataSchema?.fileName || '').toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, limit);
    } catch (error) {
      console.error('Search user sessions failed:', error);
      return [];
    }
  }

  // 归档会话
  static async archiveSession(sessionId: string, userId: string): Promise<boolean> {
    try {
      return await this.updateSession(sessionId, {
        isActive: false,
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error('Archive session failed:', error);
      return false;
    }
  }

  // 激活会话
  static async activateSession(sessionId: string, userId: string): Promise<boolean> {
    try {
      return await this.updateSession(sessionId, {
        isActive: true,
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error('Activate session failed:', error);
      return false;
    }
  }

  // 获取会话的数据样本
  static async getSessionDataSample(sessionId: string): Promise<any[] | null> {
    try {
      const session = await this.getSession(sessionId);
      return session?.dataSchema?.dataSample || null;
    } catch (error) {
      console.error('Get session data sample failed:', error);
      return null;
    }
  }

  // 设置会话的数据样本
  static async setSessionDataSample(sessionId: string, dataSample: any[]): Promise<boolean> {
    try {
      const session = await this.getSession(sessionId);
      if (!session) return false;

      const updatedDataSchema = {
        ...session.dataSchema,
        dataSample: dataSample.slice(0, 1000) // 限制最多1000行
      };

      return await this.setSessionDataSchema(sessionId, updatedDataSchema);
    } catch (error) {
      console.error('Set session data sample failed:', error);
      return false;
    }
  }
}

export default SessionService;