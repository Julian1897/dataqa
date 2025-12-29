/**
 * 会话类型定义
 * 每个会话对应一个上传的数据文件
 */

import { DataSchema } from './index';

export interface Session {
  id: string;                      // 会话唯一标识
  fileName: string;                // 上传的文件名
  fileSize: number;                // 文件大小（字节）
  dataSchema: DataSchema;          // 数据表结构信息（包含dataSample）
  rowCount: number;                // 数据行数
  columnCount: number;             // 数据列数
  createdAt: number;               // 创建时间戳
  updatedAt: number;               // 最后更新时间戳
  messageCount: number;            // 对话消息数量
}

export interface CreateSessionInput {
  fileName: string;
  fileSize: number;
  dataSchema: DataSchema;          // 会包含dataSample
  rowCount: number;
  columnCount: number;
}

export interface SessionListResponse {
  sessions: Session[];
  total: number;
}
