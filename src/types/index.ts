// 用户相关类型
export interface User {
  id: string;
  email: string;
  name?: string;
  created_at: string;
}

// 数据集相关类型
export interface Dataset {
  id: string;
  user_id: string;
  name: string;
  file_path: string;
  file_size: number;
  row_count: number;
  column_count: number;
  data_schema: DataSchema;
  data_summary?: DataSummary;
  quality_score?: number;
  created_at: string;
  is_public: boolean;
}

export interface DataSchema {
  table_name: string;
  columns: ColumnInfo[];
  sample_rows?: number;
  estimated_tokens?: number;
  dataSample?: any[]; // 数据样本（前1000行）
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  min_value?: any;
  max_value?: any;
  unique_values?: string[];
  unique_count?: number;
  sample_values?: any[];
}

export interface DataSummary {
  basic_stats: {
    total_rows: number;
    total_columns: number;
    data_quality_score: number;
  };
  column_stats?: Record<string, any>;
  correlations?: Record<string, number>;
}

// 聊天相关类型
export interface ChatSession {
  id: string;
  user_id: string;
  dataset_id: string;
  title: string;
  current_sql_context?: any;
  created_at: string;
  last_activity_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  content_type?: 'text' | 'chart' | 'insight';
  attachments?: any;
  metadata?: any;
  created_at: string;
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ChatQueryResponse {
  success: boolean;
  result: {
    data: any[];
    sql: string;
    insights: string[];
    chartConfig?: any;
    processingTime: number;
    tokenUsage: number;
  };
}

// 文件上传相关类型
export interface ParseResult {
  data: any[];
  columns: any[];
  statistics: any;
  qualityReport: any;
  rowCount: number;
}