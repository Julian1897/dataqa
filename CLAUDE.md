# 数据问答智能体系统 - 项目配置指南

> **项目类型**: AI驱动的数据分析与问答系统
> **核心能力**: 自然语言数据查询、智能洞察生成、数据质量检测
> **技术栈**: Next.js 14 + TypeScript + Redis + DeepSeek + Python数据处理

---

## 📋 项目基础信息

### 核心功能

用户上传数据表（CSV/Excel/JSON格式），通过自然语言对话进行数据查询和分析，系统自动生成包含可视化图表的详细数据洞察报告，并支持智能数据质检。

### 技术架构亮点

- **多智能体协作**: 7个专业智能体协同处理数据分析任务
- **对话式交互**: 支持多轮对话的上下文理解和记忆
- **智能洞察**: AI驱动的数据解读和业务建议
- **自动可视化**: 根据数据特征智能推荐和生成图表
- **质量保障**: ML驱动的异常检测和数据质量评估
- **Redis缓存**: 高性能的对话历史和分析结果缓存

---

## 🏗️ 系统架构

### 多智能体流水线

```mermaid
graph TB
    A[用户上传数据] --> B[Data Parser<br/>数据解析]
    C[用户查询] --> D[Query Processor<br/>查询处理]

    B --> D
    B --> E[Quality Checker<br/>数据质检]

    D --> F[Data Analyzer<br/>数据分析]
    F --> G[Insight Generator<br/>洞察生成]
    F --> H[Visualization Agent<br/>可视化生成]

    G --> I[Report Merger<br/>报告整合]
    H --> I
    E --> I

    I --> J[数据洞察报告]
```

### 技术栈选型

```
前端层: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
后端层: Next.js API Routes + Redis + ioredis
AI服务: DeepSeek Chat (主要) + Claude 3.5 Sonnet (备选)
数据处理: pandas + NumPy + scikit-learn (Python)
可视化: ECharts / Chart.js / Recharts
文件处理: Papa Parse + xlsx + 文件上传
部署平台: Vercel (Serverless) + Vercel Blob Storage
```

---

## 💻 代码规范

### 命名规范

- **组件**: PascalCase (`DataTable.tsx`, `ChatInterface.tsx`)
- **函数/变量**: camelCase (`parseDataFile`, `getSessionData`)
- **常量**: UPPER_SNAKE_CASE (`API_BASE_URL`, `REDIS_KEYS`, `MAX_FILE_SIZE`)
- **文件夹**: kebab-case (`data-upload/`, `chat-interface/`, `data-viz/`)
- **CSS类**: kebab-case (`data-table-container`, `chat-message`)

### 智能体命名规范

```typescript
// 智能体类命名
class DataParserAgent extends BaseAgent {}
class QueryProcessorAgent extends BaseAgent {}
class DataAnalyzerAgent extends BaseAgent {}

// 智能体文件命名
src/agents/data-parser.agent.ts
src/agents/query-processor.agent.ts
src/agents/data-analyzer.agent.ts
src/agents/insight-generator.agent.ts
src/agents/visualization.agent.ts
src/agents/quality-checker.agent.ts
src/agents/report-merger.agent.ts
```

### 文件结构规范

```text
src/
├── app/                              # Next.js App Router
│   ├── (main)/                       # 主应用路由组
│   │   ├── dashboard/                # 数据看板
│   │   ├── chat/                     # 对话界面
│   │   └── reports/                  # 报告列表
│   ├── api/                          # API Routes
│   │   ├── data/                     # 数据上传和管理
│   │   │   ├── upload/               # 文件上传
│   │   │   └── parse/                # 数据解析
│   │   ├── query/                    # 查询处理
│   │   │   ├── chat/                 # 对话查询
│   │   │   └── analyze/              # 分析执行
│   │   ├── quality/                  # 数据质检
│   │   │   └── check/                # 质量检查
│   │   ├── report/                   # 报告生成
│   │   │   └── generate/             # 生成报告
│   │   └── session/                  # 会话管理
│   │       └── [sessionId]/          # 会话操作
│   └── globals.css                   # 全局样式
├── components/                       # React组件
│   ├── ui/                          # shadcn/ui基础组件
│   └── features/                     # 业务组件
│       ├── data-upload/              # 数据上传组件
│       ├── chat-interface/           # 聊天界面
│       ├── data-table/               # 数据表格
│       ├── chart-display/            # 图表展示
│       ├── quality-report/           # 质量报告
│       └── insight-panel/            # 洞察面板
├── agents/                           # 多智能体系统
│   ├── base/                         # 基础智能体类
│   │   └── base-agent.ts             # Agent基类
│   ├── data-parser.agent.ts          # 数据解析智能体
│   ├── query-processor.agent.ts      # 查询处理智能体
│   ├── data-analyzer.agent.ts        # 数据分析智能体
│   ├── insight-generator.agent.ts    # 洞察生成智能体
│   ├── visualization.agent.ts        # 可视化智能体
│   ├── quality-checker.agent.ts      # 质量检查智能体
│   └── report-merger.agent.ts        # 报告整合智能体
├── lib/                              # 工具函数库
│   ├── redis.ts                      # Redis客户端
│   ├── deepseek.ts                   # DeepSeek API客户端
│   ├── data-parser.ts                # 数据解析工具
│   ├── chart-generator.ts            # 图表生成工具
│   └── quality-checker.ts            # 质量检查工具
├── services/                         # 业务服务层
│   ├── data.service.ts               # 数据管理服务
│   ├── query.service.ts              # 查询服务
│   ├── analysis.service.ts           # 分析服务
│   ├── conversation.service.ts       # 对话服务
│   └── agent-coordinator.ts          # 智能体协调器
├── hooks/                            # 自定义Hooks
│   ├── useDataUpload.ts
│   ├── useChat.ts
│   ├── useDataQuery.ts
│   └── useVisualization.ts
├── stores/                           # 状态管理
│   ├── useSessionStore.ts            # 会话状态
│   ├── useDataStore.ts               # 数据状态
│   └── useChatStore.ts               # 聊天状态
├── types/                            # TypeScript类型
│   ├── data.ts                       # 数据相关类型
│   ├── agent.ts                      # 智能体类型
│   ├── query.ts                      # 查询类型
│   ├── visualization.ts              # 可视化类型
│   └── api.ts                        # API响应类型
├── prompts/                          # AI Prompt模板
│   ├── query-understanding.prompt.ts # 查询理解
│   ├── insight-generation.prompt.ts  # 洞察生成
│   ├── data-explanation.prompt.ts    # 数据解释
│   └── quality-check.prompt.ts       # 质量检查
├── config/                           # 配置文件
│   ├── agent.config.ts               # 智能体配置
│   ├── redis.config.ts               # Redis配置
│   └── chart.config.ts               # 图表配置
└── utils/                            # 通用工具
    ├── file-validator.ts             # 文件验证
    ├── data-transformer.ts           # 数据转换
    └── hash.ts                       # 哈希工具
```

### TypeScript 规范

```typescript
// 智能体基类
export abstract class BaseAgent {
  abstract agentType: AgentType;
  abstract dependencies: AgentType[];

  // 必须定义返回类型
  abstract async execute(input: AgentInput): Promise<AgentOutput>;

  // 避免使用any，使用具体类型
  protected validateInput(input: unknown): boolean {
    // 类型安全验证
  }

  // 使用interface定义对象类型
  protected preprocess(input: AgentInput): PreprocessedInput {
    // 预处理逻辑
  }
}

// 使用类型别名定义联合类型
export type AgentStatus = 'pending' | 'running' | 'completed' | 'failed';
export type QueryType = 'filter' | 'aggregate' | 'compare' | 'trend';
export type ChartType = 'line' | 'bar' | 'pie' | 'scatter' | 'heatmap';

// 数据相关类型定义
export interface DataSchema {
  columns: ColumnInfo[];
  rowCount: number;
  fileSize: number;
  encoding: string;
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  nullable: boolean;
  uniqueCount: number;
  missingCount: number;
}

// 对话消息类型
export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  metadata?: {
    queryType?: QueryType;
    visualizations?: string[];
    insights?: string[];
  };
}

// Redis存储的对话历史类型
export interface ConversationHistory {
  sessionId: string;
  messages: ChatMessage[];
  dataSchema?: DataSchema;
  createdAt: number;
  updatedAt: number;
}
```

### React 组件规范

```typescript
// 使用函数组件 + Hooks
interface ChatInterfaceProps {
  sessionId: string;
  initialData?: DataSchema;
  onQuerySubmit?: (query: string) => void;
}

export function ChatInterface({
  sessionId,
  initialData,
  onQuerySubmit,
}: ChatInterfaceProps) {
  // Props使用解构赋值
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 自定义Hook以use开头
  const { sendQuery, isProcessing } = useChat(sessionId);

  // 处理查询提交
  const handleSubmit = async (query: string) => {
    setIsLoading(true);
    try {
      const response = await sendQuery(query);
      setMessages(prev => [...prev, response]);
      onQuerySubmit?.(query);
    } catch (error) {
      console.error('Query failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-interface-container">
      {/* 聊天界面内容 */}
    </div>
  );
}

// 文件名与组件名保持一致
export default ChatInterface;
```

### API 规范

```typescript
// 所有API请求必须使用try-catch包裹
export async function uploadDataFile(file: File): Promise<DataUploadResponse> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/data/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to upload data file:', error);
    throw new Error('数据文件上传失败，请稍后重试');
  }
}

// 聊天查询API
export async function sendChatQuery(
  sessionId: string,
  query: string
): Promise<ChatResponse> {
  try {
    const response = await fetch('/api/query/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, query }),
    });

    if (!response.ok) {
      throw new Error(`Query failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Chat query failed:', error);
    throw error;
  }
}

// Redis对话历史管理
export async function getConversationHistory(
  sessionId: string
): Promise<ChatMessage[]> {
  const key = `session:${sessionId}:conversation`;
  const messages = await redis.lrange(key, 0, -1);
  return messages.map(msg => JSON.parse(msg));
}

export async function saveMessageToHistory(
  sessionId: string,
  message: ChatMessage
): Promise<void> {
  const key = `session:${sessionId}:conversation`;
  await redis.rpush(key, JSON.stringify(message));
  await redis.expire(key, 7 * 24 * 60 * 60); // 7天过期
}
```

---

## 🔒 安全注意事项

### 环境变量管理

```bash
# .env.local (本地开发)
REDIS_URL="redis://localhost:6379"
DEEPSEEK_API_KEY="sk-your-deepseek-key"
ANTHROPIC_API_KEY="sk-ant-your-claude-key"  # 备用
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_token"

# 前端只暴露NEXT_PUBLIC_前缀变量
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_MAX_FILE_SIZE="52428800"  # 50MB
```

### API安全

```typescript
// API路由安全中间件
export async function middleware(request: NextRequest) {
  // 1. Rate Limiting (基于IP或Session)
  const identifier = request.ip || request.headers.get('x-session-id');
  const { success } = await rateLimit.limit(identifier);

  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  // 2. CORS配置
  const response = NextResponse.next();
  response.headers.set(
    'Access-Control-Allow-Origin',
    process.env.ALLOWED_ORIGIN || '*'
  );

  return response;
}

// 文件上传安全检查
export async function validateUploadedFile(file: File): Promise<ValidationResult> {
  const errors: string[] = [];

  // 1. 文件类型检查
  const allowedTypes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/json',
  ];
  if (!allowedTypes.includes(file.type)) {
    errors.push('仅支持CSV、Excel、JSON格式');
  }

  // 2. 文件大小检查（50MB）
  if (file.size > 50 * 1024 * 1024) {
    errors.push('文件大小不能超过50MB');
  }

  // 3. 文件名安全检查
  const unsafePattern = /[<>:"/\\|?*\x00-\x1f]/;
  if (unsafePattern.test(file.name)) {
    errors.push('文件名包含不安全字符');
  }

  return { errors, isValid: errors.length === 0 };
}

// 敏感数据脱敏
export function maskSensitiveData(data: any[]): any[] {
  // 检测敏感列（邮箱、手机号、身份证等）
  // 自动脱敏处理
  return data.map(row => ({
    ...row,
    // 示例：手机号脱敏
    phone: row.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
  }));
}
```

### Redis数据安全

```typescript
// Redis连接配置
export const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  tls: process.env.NODE_ENV === 'production' ? {} : undefined,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

// 敏感数据加密存储
import { encrypt, decrypt } from '@/lib/crypto';

export async function saveSecureData(
  key: string,
  data: any,
  ttl?: number
): Promise<void> {
  const encrypted = encrypt(JSON.stringify(data));
  if (ttl) {
    await redis.setex(key, ttl, encrypted);
  } else {
    await redis.set(key, encrypted);
  }
}

export async function getSecureData(key: string): Promise<any | null> {
  const encrypted = await redis.get(key);
  if (!encrypted) return null;
  return JSON.parse(decrypt(encrypted));
}
```

---

## ⚡ 性能优化

### 前端优化

```typescript
// 代码分割和懒加载
const ChatInterface = dynamic(() => import('@/components/features/chat-interface'), {
  loading: () => <ChatSkeleton />,
  ssr: false, // 聊天界面不需要SSR
});

const DataTable = dynamic(() => import('@/components/features/data-table'), {
  loading: () => <TableSkeleton />,
});

// 使用React.memo避免不必要重渲染
export const MessageItem = React.memo(({ message }: MessageItemProps) => {
  return (
    <div className="message-item">
      {message.content}
    </div>
  );
});

// 使用useMemo缓存计算结果
const filteredData = useMemo(() => {
  return data.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
}, [data, searchTerm]);

// 虚拟滚动处理大数据表
import { useVirtualizer } from '@tanstack/react-virtual';

export function VirtualDataTable({ data }: { data: any[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 35, // 每行高度
    overscan: 10, // 预渲染行数
  });

  return (
    <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
      {virtualizer.getVirtualItems().map(virtualRow => (
        <div key={virtualRow.index}>{/* 渲染行数据 */}</div>
      ))}
    </div>
  );
}
```

### 智能体性能优化

```typescript
// 并行化智能体执行
export async function executeParallelAgents(
  sessionId: string,
  analysisResult: AnalysisResult
): Promise<{ insights: Insight[]; charts: ChartConfig[] }> {
  // 并行执行洞察生成和可视化生成
  const [insights, charts] = await Promise.all([
    insightGenerator.execute({ sessionId, analysisResult }),
    visualizationAgent.execute({ sessionId, analysisResult }),
  ]);

  return { insights, charts };
}

// 分析结果缓存
export class AnalysisCache {
  private cache = new Map<string, AnalysisResult>();

  async getCachedResult(
    sessionId: string,
    queryHash: string
  ): Promise<AnalysisResult | null> {
    // 先查内存缓存
    const memKey = `${sessionId}:${queryHash}`;
    if (this.cache.has(memKey)) {
      return this.cache.get(memKey)!;
    }

    // 再查Redis缓存
    const redisKey = `session:${sessionId}:analysis:${queryHash}`;
    const cached = await redis.get(redisKey);
    if (cached) {
      const result = JSON.parse(cached);
      this.cache.set(memKey, result);
      return result;
    }

    return null;
  }

  async setCachedResult(
    sessionId: string,
    queryHash: string,
    result: AnalysisResult
  ): Promise<void> {
    const memKey = `${sessionId}:${queryHash}`;
    this.cache.set(memKey, result);

    const redisKey = `session:${sessionId}:analysis:${queryHash}`;
    await redis.setex(redisKey, 3600, JSON.stringify(result));
  }
}
```

### 后端优化

```typescript
// Redis批量操作
export async function saveAnalysisResults(
  sessionId: string,
  results: AnalysisResult
): Promise<void> {
  const pipeline = redis.pipeline();

  // 批量设置数据
  pipeline.hset(`session:${sessionId}:results`, results);
  pipeline.set(`session:${sessionId}:updated`, Date.now());
  pipeline.expire(`session:${sessionId}:results`, 86400); // 24小时

  await pipeline.exec();
}

// 数据流式处理（大文件）
export async function* processLargeDataset(
  filePath: string,
  chunkSize: number = 10000
): AsyncGenerator<any[]> {
  const stream = fs.createReadStream(filePath);
  const parser = stream.pipe(csv());

  let chunk: any[] = [];

  for await (const row of parser) {
    chunk.push(row);
    if (chunk.length >= chunkSize) {
      yield chunk;
      chunk = [];
    }
  }

  if (chunk.length > 0) {
    yield chunk;
  }
}

// DeepSeek流式响应
export async function streamDeepSeekResponse(
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<string> {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      stream: true,
    }),
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let fullResponse = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    fullResponse += chunk;
    onChunk(chunk);
  }

  return fullResponse;
}
```

---

## 🧪 开发流程

### Git工作流

```bash
# 功能开发分支
git checkout -b feature/chat-interface

# Commit格式规范
git commit -m "feat(chat): add message streaming support"

# 提交类型说明
feat: 新功能（feature）
fix: Bug修复
docs: 文档更新
style: 代码格式调整（不影响功能）
refactor: 代码重构
perf: 性能优化
test: 测试相关
chore: 构建/工具相关
```

### 测试规范

```typescript
// 智能体单元测试
describe('DataParserAgent', () => {
  it('should parse CSV file correctly', async () => {
    const agent = new DataParserAgent();
    const input = { filePath: 'test-data.csv' };

    const result = await agent.execute(input);

    expect(result.schema).toBeDefined();
    expect(result.schema.columns).toHaveLength.greaterThan(0);
    expect(result.rowCount).toBeGreaterThan(0);
  });

  it('should detect column types correctly', async () => {
    const agent = new DataParserAgent();
    const input = { filePath: 'test-data-types.csv' };

    const result = await agent.execute(input);

    expect(result.schema.columns[0].type).toBe('number');
    expect(result.schema.columns[1].type).toBe('string');
  });
});

// 查询处理测试
describe('QueryProcessorAgent', () => {
  it('should understand filter query', async () => {
    const agent = new QueryProcessorAgent();
    const input = {
      sessionId: 'test-session',
      query: '找出销售额大于1000的记录',
      schema: testSchema,
    };

    const result = await agent.execute(input);

    expect(result.queryType).toBe('filter');
    expect(result.operations).toContain('sales > 1000');
  });
});

// API集成测试
describe('POST /api/query/chat', () => {
  it('should process chat query successfully', async () => {
    const response = await POST('/api/query/chat', {
      body: {
        sessionId: 'test-session',
        query: '统计每个城市的平均销售额',
      },
    });

    expect(response.status).toBe(200);
    expect(response.body.answer).toBeDefined();
    expect(response.body.visualizations).toBeInstanceOf(Array);
  });
});

// Redis对话历史测试
describe('Conversation History', () => {
  it('should save and retrieve conversation history', async () => {
    const sessionId = 'test-session';
    const message: ChatMessage = {
      id: '1',
      sessionId,
      role: 'user',
      content: 'test query',
      timestamp: Date.now(),
    };

    await saveMessageToHistory(sessionId, message);
    const history = await getConversationHistory(sessionId);

    expect(history).toHaveLength(1);
    expect(history[0].content).toBe('test query');
  });
});
```

---

## 🔧 特殊注意事项

### 数据处理注意事项

```typescript
// 大数据集处理策略
export function shouldSampleData(rowCount: number): boolean {
  return rowCount > 1_000_000; // 超过100万行采样
}

export function getSampleSize(rowCount: number): number {
  if (rowCount <= 100_000) return rowCount;
  if (rowCount <= 1_000_000) return 100_000;
  return Math.min(500_000, Math.floor(rowCount * 0.1)); // 10%采样，最多50万
}

// 数据类型智能推断
export function inferColumnType(values: any[]): ColumnType {
  const nonNullValues = values.filter(v => v !== null && v !== undefined);
  if (nonNullValues.length === 0) return 'string';

  // 检查是否为数字
  const numericCount = nonNullValues.filter(v => !isNaN(Number(v))).length;
  if (numericCount / nonNullValues.length > 0.9) return 'number';

  // 检查是否为日期
  const dateCount = nonNullValues.filter(v => !isNaN(Date.parse(v))).length;
  if (dateCount / nonNullValues.length > 0.9) return 'date';

  // 检查是否为布尔值
  const boolValues = ['true', 'false', '1', '0', 'yes', 'no'];
  const boolCount = nonNullValues.filter(v =>
    boolValues.includes(String(v).toLowerCase())
  ).length;
  if (boolCount / nonNullValues.length > 0.9) return 'boolean';

  return 'string';
}
```

### DeepSeek对话优化

```typescript
// 构建上下文感知的Prompt
export function buildContextAwarePrompt(
  query: string,
  conversationHistory: ChatMessage[],
  dataSchema: DataSchema
): string {
  const recentMessages = conversationHistory.slice(-5); // 最近5条消息
  const context = recentMessages
    .map(msg => `${msg.role}: ${msg.content}`)
    .join('\n');

  const schemaInfo = dataSchema.columns
    .map(col => `- ${col.name} (${col.type})`)
    .join('\n');

  return `# 数据表结构
${schemaInfo}

# 对话历史
${context}

# 当前问题
${query}

请基于以上数据表结构和对话历史，理解用户的查询意图，并生成相应的数据分析计划。`;
}

// DeepSeek API重试机制
export async function callDeepSeekWithRetry(
  prompt: string,
  maxRetries: number = 3
): Promise<string> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        throw new Error(`DeepSeek API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      lastError = error as Error;
      console.warn(`DeepSeek API attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // 指数退避
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}
```

---

## 📝 总结

本项目基于多智能体架构，实现了智能化的数据问答系统。关键要点：

1. **多智能体协作**: 7个专业智能体协同处理，确保分析质量
2. **对话式体验**: 基于Redis的对话历史管理，支持上下文理解
3. **DeepSeek驱动**: 使用DeepSeek Chat进行意图理解和洞察生成
4. **智能可视化**: 自动推荐和生成最适合的图表类型
5. **数据质量**: ML驱动的异常检测和质量评估
6. **类型安全**: 全面的TypeScript类型定义和检查
7. **性能优化**: 缓存策略、并行处理、流式响应
8. **安全防护**: 多层次的安全验证和数据保护

**核心特性**:

- ✅ **零代码分析**: 用户通过自然语言即可进行复杂数据分析
- ✅ **智能洞察**: AI自动发现数据中的模式和异常
- ✅ **实时交互**: 流式响应提供更好的用户体验
- ✅ **对话记忆**: Redis存储对话历史，支持多轮对话
- ✅ **质量保障**: 全面的数据质检和异常检测
- ✅ **可视化**: 自动生成专业的数据可视化图表

通过遵循这些规范，确保系统的高可靠性、可维护性和可扩展性，为用户提供流畅的数据分析体验。
