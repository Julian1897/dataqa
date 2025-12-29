/**
 * 会话管理服务
 * 负责会话的创建、查询、更新和删除（基于Redis）
 */

import { v4 as uuidv4 } from 'uuid';
import { Session, CreateSessionInput, SessionListResponse } from '@/types/session';
import { RedisService } from '@/lib/redis';

export class SessionService {
  /**
   * 创建新会话（存储到Redis）
   */
  static async createSession(input: CreateSessionInput): Promise<Session> {
    const session: Session = {
      id: uuidv4(),
      fileName: input.fileName,
      fileSize: input.fileSize,
      dataSchema: input.dataSchema, // 🔥 这里会包含dataSample
      rowCount: input.rowCount,
      columnCount: input.columnCount,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    };

    try {
      // 🔥 保存到Redis
      const key = `session:${session.id}`;
      await RedisService.setObject(key, session, 7 * 24 * 60 * 60); // 7天过期

      // 🔥 添加到会话列表（使用sorted set，按updatedAt排序）
      const client = RedisService.getInstance();
      await client.zadd('sessions:list', session.updatedAt, session.id);

      console.log('✅ 会话创建成功并保存到Redis:', {
        sessionId: session.id,
        hasSample: !!session.dataSchema.dataSample,
        sampleSize: session.dataSchema.dataSample?.length || 0
      });
    } catch (error) {
      console.error('❌ 保存会话到Redis失败:', error);
    }

    return session;
  }

  /**
   * 获取会话列表（从Redis读取）
   */
  static async getSessionList(): Promise<SessionListResponse> {
    try {
      // 🔥 从sorted set获取所有会话ID（按updatedAt倒序）
      const client = RedisService.getInstance();
      const sessionIds = await client.zrevrange('sessions:list', 0, -1);

      // 🔥 批量获取会话详情
      const sessions: Session[] = [];
      for (const sessionId of sessionIds) {
        const session = await this.getSessionById(sessionId);
        if (session) {
          sessions.push(session);
        }
      }

      console.log('✅ 从Redis加载会话列表:', { count: sessions.length });

      return {
        sessions,
        total: sessions.length,
      };
    } catch (error) {
      console.error('❌ 从Redis读取会话列表失败:', error);
      return {
        sessions: [],
        total: 0,
      };
    }
  }

  /**
   * 根据ID获取会话详情（从Redis读取）
   */
  static async getSessionById(sessionId: string): Promise<Session | null> {
    try {
      const key = `session:${sessionId}`;
      const session = await RedisService.getObject<Session>(key);

      if (session) {
        console.log('✅ 从Redis获取会话成功:', {
          sessionId,
          hasSample: !!session.dataSchema?.dataSample,
          sampleSize: session.dataSchema?.dataSample?.length || 0
        });
      }

      return session;
    } catch (error) {
      console.error('❌ 从Redis读取会话失败:', error);
      return null;
    }
  }

  /**
   * 更新会话（更新Redis中的数据）
   */
  static async updateSession(sessionId: string, updates: Partial<Session>): Promise<Session | null> {
    try {
      const session = await this.getSessionById(sessionId);
      if (!session) return null;

      const updatedSession: Session = {
        ...session,
        ...updates,
        updatedAt: Date.now(),
      };

      // 🔥 更新Redis中的会话
      const key = `session:${sessionId}`;
      await RedisService.setObject(key, updatedSession, 7 * 24 * 60 * 60);

      // 🔥 更新sorted set中的排序分数
      const client = RedisService.getInstance();
      await client.zadd('sessions:list', updatedSession.updatedAt, sessionId);

      console.log('✅ 会话已在Redis中更新:', { sessionId });

      return updatedSession;
    } catch (error) {
      console.error('❌ 更新Redis中的会话失败:', error);
      return null;
    }
  }

  /**
   * 删除会话（从Redis删除）
   */
  static async deleteSession(sessionId: string): Promise<boolean> {
    try {
      // 🔥 删除会话数据
      const key = `session:${sessionId}`;
      await RedisService.del(key);

      // 🔥 从sorted set中移除
      const client = RedisService.getInstance();
      await client.zrem('sessions:list', sessionId);

      // 🔥 删除相关的对话历史
      const messagesKey = `session:${sessionId}:messages`;
      await RedisService.del(messagesKey);

      console.log('✅ 会话已从Redis删除:', { sessionId });

      return true;
    } catch (error) {
      console.error('❌ 从Redis删除会话失败:', error);
      return false;
    }
  }

  /**
   * 增加会话消息计数（更新Redis）
   */
  static async incrementMessageCount(sessionId: string): Promise<Session | null> {
    try {
      const session = await this.getSessionById(sessionId);
      if (!session) return null;

      session.messageCount += 1;
      session.updatedAt = Date.now();

      // 🔥 保存到Redis
      const key = `session:${sessionId}`;
      await RedisService.setObject(key, session, 7 * 24 * 60 * 60);

      // 🔥 更新sorted set中的排序分数
      const client = RedisService.getInstance();
      await client.zadd('sessions:list', session.updatedAt, sessionId);

      return session;
    } catch (error) {
      console.error('❌ 增加消息计数失败:', error);
      return null;
    }
  }

  /**
   * 获取会话的数据样本（从Redis读取）
   */
  static async getSessionDataSample(sessionId: string): Promise<any[] | null> {
    try {
      const session = await this.getSessionById(sessionId);
      const sample = session?.dataSchema?.dataSample || null;

      console.log('🔍 从Redis获取数据样本:', {
        sessionId,
        hasSample: !!sample,
        sampleSize: sample?.length || 0
      });

      return sample;
    } catch (error) {
      console.error('❌ 获取数据样本失败:', error);
      return null;
    }
  }
}
