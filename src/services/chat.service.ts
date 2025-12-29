/**
 * 对话消息管理服务
 * 负责消息的存储和检索（基于Redis）
 */

import { v4 as uuidv4 } from 'uuid';
import { ChatMessage, SendMessageInput, ChatHistoryResponse } from '@/types/chat';
import { RedisService } from '@/lib/redis';

export class ChatService {
  /**
   * 保存消息到会话（存储到Redis）
   */
  static async saveMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string,
    metadata?: any
  ): Promise<ChatMessage> {
    const message: ChatMessage = {
      id: uuidv4(),
      sessionId,
      role,
      content,
      timestamp: Date.now(),
      metadata,
    };

    try {
      // 🔥 保存到Redis列表
      const key = `session:${sessionId}:messages`;
      await RedisService.rpush(key, JSON.stringify(message));

      // 设置过期时间（7天）
      await RedisService.expire(key, 7 * 24 * 60 * 60);

      console.log('✅ 消息已保存到Redis:', {
        sessionId,
        messageId: message.id,
        role,
        hasMetadata: !!metadata,
        hasVisualization: !!metadata?.visualizationImage,
        visualizationLength: metadata?.visualizationImage?.length || 0
      });
    } catch (error) {
      console.error('❌ 保存消息到Redis失败:', error);
      // 即使Redis失败，也返回消息对象，避免中断流程
    }

    return message;
  }

  /**
   * 获取会话的对话历史（从Redis读取）
   */
  static async getChatHistory(sessionId: string): Promise<ChatHistoryResponse> {
    try {
      const key = `session:${sessionId}:messages`;
      const messagesData = await RedisService.lrange(key, 0, -1);

      const messages: ChatMessage[] = messagesData.map(msg => JSON.parse(msg));

      console.log('✅ 从Redis加载对话历史:', { sessionId, count: messages.length });

      return {
        messages,
        sessionId,
        total: messages.length,
      };
    } catch (error) {
      console.error('❌ 从Redis读取对话历史失败:', error);
      // Redis失败时返回空历史
      return {
        messages: [],
        sessionId,
        total: 0,
      };
    }
  }

  /**
   * 清空会话的对话历史（从Redis删除）
   */
  static async clearChatHistory(sessionId: string): Promise<boolean> {
    try {
      const key = `session:${sessionId}:messages`;
      await RedisService.del(key);
      console.log('✅ 对话历史已从Redis清除:', { sessionId });
      return true;
    } catch (error) {
      console.error('❌ 清除对话历史失败:', error);
      return false;
    }
  }
}
