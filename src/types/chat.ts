/**
 * 对话消息类型定义
 */

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;                      // 消息唯一标识
  sessionId: string;               // 所属会话ID
  role: MessageRole;               // 消息角色（用户/AI）
  content: string;                 // 消息内容
  timestamp: number;               // 消息时间戳
  metadata?: {
    error?: string;                // 错误信息（如果有）
    processingTime?: number;       // 处理耗时（毫秒）
    visualizationImage?: string;   // 🔥 可视化图片（Base64 DataURL）
  };
}

export interface SendMessageInput {
  sessionId: string;
  content: string;
}

export interface SendMessageResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface ChatHistoryResponse {
  messages: ChatMessage[];
  sessionId: string;
  total: number;
}
