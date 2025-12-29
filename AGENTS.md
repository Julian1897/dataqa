# 数据问答智能体系统 - 智能体架构文档

> **文档版本**: v1.0.0
> **创建日期**: 2025-12-13
> **系统类型**: AI驱动的数据分析与问答系统
> **架构灵感**: 多智能体协作模式

---

## 📋 智能体架构概览

本系统采用**多智能体协作架构**，将数据分析任务分解为多个专业化的子智能体，通过协作完成从数据上传到智能洞察报告的全流程。

```mermaid
graph TB
    subgraph "用户输入"
        A[数据表文件<br/>CSV/Excel/JSON] --> B[用户查询问题]
    end

    subgraph "智能体流水线"
        C[Data Parser<br/>数据解析器]
        D[Query Processor<br/>查询处理器]
        E[Data Analyzer<br/>数据分析器]
        F[Insight Generator<br/>洞察生成器]
        G[Visualization Agent<br/>可视化生成器]
        H[Quality Checker<br/>数据质检器]
        I[Report Merger<br/>报告整合器]
    end

    subgraph "最终输出"
        J[数据洞察报告<br/>含可视化图表]
        K[数据质量报告<br/>异常检测结果]
    end

    A --> C
    C --> D
    C --> H
    B --> D
    D --> E
    E --> F
    E --> G
    F --> I
    G --> I
    H --> I
    I --> J
    I --> K
```

---

## 🤖 智能体详细设计

### 1. Data Parser (数据解析器)

**职责**: 解析用户上传的数据表，提取结构化信息和元数据

**输入**:
- CSV / Excel / JSON 格式的数据文件
- 文件元信息（大小、编码等）

**输出**:
- `data_schema.json`: 数据结构信息
- `data_sample.json`: 数据样本
- `data_statistics.json`: 基础统计信息

**核心功能**:
- 数据文件格式识别和解析
- 列名提取和数据类型推断
- 缺失值、唯一值统计
- 数据量级评估
- 编码格式检测和处理

**技术栈**:
- `pandas`: 数据解析和处理
- `openpyxl/xlrd`: Excel 文件读取
- `chardet`: 编码检测

**工作流程**:
```typescript
async function parseDataFile(filePath: string): Promise<DataParseResult> {
    // 1. 检测文件格式和编码
    const fileInfo = await detectFileFormat(filePath);

    // 2. 读取数据表
    const dataFrame = await readDataFile(filePath, fileInfo);

    // 3. 提取数据模式
    const schema = extractDataSchema(dataFrame);

    // 4. 计算基础统计
    const statistics = calculateBasicStatistics(dataFrame);

    // 5. 生成数据样本
    return {
        schema,
        statistics,
        sample: dataFrame.head(100),
        rowCount: dataFrame.length,
        columnCount: dataFrame.columns.length,
    };
}
```

### 2. Query Processor (查询处理器)

**职责**: 理解用户自然语言查询，生成数据操作指令

**输入**:

- 用户自然语言查询
- `data_schema.json`: 数据表结构
- 对话历史记录（从Redis获取）

**输出**:

- `query_plan.json`: 查询执行计划
- `data_operations.json`: 数据操作指令

**核心功能**:

- 自然语言理解和意图识别
- 查询条件提取和参数识别
- 生成 pandas 查询代码
- 处理多轮对话上下文
- 查询语义验证

**查询类型支持**:

```typescript
enum QueryType {
    FILTER = 'filter',           // 筛选查询：找到满足条件的数据
    AGGREGATE = 'aggregate',     // 聚合查询：统计、求和、平均值
    COMPARE = 'compare',         // 对比查询：比较不同维度数据
    TREND = 'trend',             // 趋势查询：时间序列分析
    CORRELATION = 'correlation', // 关联查询：变量相关性分析
    RANK = 'rank',               // 排名查询：TopN/BottomN
}
```

### 3. Data Analyzer (数据分析器)

**职责**: 执行数据分析操作，生成分析结果

**输入**:

- `query_plan.json`: 查询计划
- 原始数据表
- 分析配置参数

**输出**:

- `analysis_results.json`: 分析结果数据
- `analysis_metadata.json`: 分析元数据

**核心功能**:

- 执行数据筛选、聚合、分组操作
- 统计分析：均值、中位数、方差、分位数
- 相关性分析和假设检验
- 时间序列分析
- 异常值检测

**分析能力**:

```typescript
interface AnalysisCapabilities {
    descriptive: {
        summary: '描述性统计',
        distribution: '分布分析',
        frequency: '频次统计',
    };
    comparative: {
        groupBy: '分组对比',
        trend: '趋势对比',
        beforeAfter: '前后对比',
    };
    predictive: {
        correlation: '相关性分析',
        regression: '回归分析',
        clustering: '聚类分析',
    };
}
```

### 4. Insight Generator (洞察生成器)

**职责**: 基于分析结果生成业务洞察和建议

**输入**:

- `analysis_results.json`: 分析结果
- `data_schema.json`: 数据结构
- 用户查询上下文

**输出**:

- `insights.json`: 数据洞察内容
- `recommendations.json`: 行动建议

**核心功能**:

- 识别数据模式和趋势
- 发现异常点和关键发现
- 生成业务解读和建议
- 提供数据驱动的决策支持
- 使用自然语言解释分析结果

**洞察类型**:

- **趋势洞察**: 识别上升/下降趋势及拐点
- **异常洞察**: 发现异常值及其可能原因
- **对比洞察**: 不同维度/时间段的差异分析
- **关联洞察**: 变量间的相关性和因果关系
- **预测洞察**: 基于历史数据的未来预测

### 5. Visualization Agent (可视化生成器)

**职责**: 生成数据可视化图表，使用多种图表类型

**输入**:

- `analysis_results.json`: 分析结果
- `insights.json`: 数据洞察
- 可视化偏好设置

**输出**:

- 图表配置文件（ECharts/Chart.js格式）
- 图表元数据和说明

**支持的图表类型**:

```typescript
enum ChartType {
    LINE = 'line',           // 折线图：趋势分析
    BAR = 'bar',             // 柱状图：对比分析
    PIE = 'pie',             // 饼图：占比分析
    SCATTER = 'scatter',     // 散点图：相关性分析
    HEATMAP = 'heatmap',     // 热力图：矩阵数据
    BOX = 'box',             // 箱线图：分布分析
    HISTOGRAM = 'histogram', // 直方图：频次分布
    RADAR = 'radar',         // 雷达图：多维对比
}
```

**图表智能选择**:

- 根据数据类型自动推荐最佳图表
- 考虑数据维度和数量级
- 优化图表配色和布局
- 添加交互功能和注释

### 6. Quality Checker (数据质检器)

**职责**: 检测数据质量问题，识别异常数据

**输入**:

- 原始数据表
- `data_schema.json`: 数据结构
- 质检规则配置

**输出**:

- `quality_report.json`: 数据质量报告
- `anomalies.json`: 异常数据列表
- `suggestions.json`: 改进建议

**核心功能**:

- **完整性检查**: 缺失值检测和分析
- **准确性检查**: 数据格式和范围验证
- **一致性检查**: 跨列约束验证
- **唯一性检查**: 重复数据检测
- **异常检测**: 统计异常和业务异常

**质检维度**:

```typescript
interface QualityDimensions {
    completeness: {
        missingValues: '缺失值比例',
        nullPatterns: '缺失模式分析',
    };
    accuracy: {
        dataTypeErrors: '数据类型错误',
        rangeViolations: '取值范围异常',
        formatErrors: '格式不符',
    };
    consistency: {
        duplicates: '重复记录',
        contradictions: '数据矛盾',
        referenceErrors: '参照完整性',
    };
    timeliness: {
        outdatedRecords: '过期数据',
        timestampIssues: '时间戳异常',
    };
}
```

**异常检测算法**:

- Z-Score 方法：识别统计异常值
- IQR 方法：箱线图异常检测
- 孤立森林：多维异常检测
- 业务规则：基于领域知识的规则引擎

### 7. Report Merger (报告整合器)

**职责**: 整合所有分析结果，生成完整的数据洞察报告

**输入**:

- `insights.json`: 数据洞察
- `analysis_results.json`: 分析结果
- 图表配置文件
- `quality_report.json`: 质量报告（可选）

**输出**:

- `complete_report.json`: 完整报告数据
- `report.html`: HTML格式报告（可视化）
- `summary.md`: Markdown摘要

**整合功能**:

- 统一格式和样式
- 图表嵌入和引用
- 章节结构化组织
- 生成报告摘要
- 添加交互导航

**报告结构**:

```markdown
# 数据分析报告

## 执行摘要
- 主要发现（3-5条）
- 关键指标概览
- 核心建议

## 数据概览
- 数据源信息
- 数据规模和范围
- 数据质量评分

## 详细分析
- 各维度分析结果
- 可视化图表
- 数据洞察解读

## 数据质量报告（可选）
- 质量问题清单
- 异常数据分析
- 改进建议

## 结论与建议
- 数据驱动的决策建议
- 后续行动计划
```

---

## 🔄 智能体协作机制

### 工作流程管理

```mermaid
sequenceDiagram
    participant U as 用户
    participant FM as 文件管理器
    participant DP as Data Parser
    participant QP as Query Processor
    participant DA as Data Analyzer
    participant IG as Insight Generator
    participant VA as Visualization Agent
    participant QC as Quality Checker
    participant RM as Report Merger
    participant R as Redis缓存

    U->>FM: 上传数据表
    FM->>DP: 解析数据文件
    DP->>R: 存储数据schema和统计
    DP->>FM: 返回解析结果

    U->>QP: 提交自然语言查询
    QP->>R: 获取对话历史
    QP->>DA: 生成查询执行计划
    DA->>R: 缓存分析结果
    DA->>IG: 传递分析数据

    par 并行处理
        IG->>RM: 生成洞察内容
    and
        DA->>VA: 传递可视化数据
        VA->>RM: 生成图表配置
    and
        DP->>QC: 触发质检（可选）
        QC->>RM: 质量报告
    end

    RM->>R: 存储完整报告
    RM->>U: 返回数据洞察报告

    U->>QP: 继续对话
    QP->>R: 更新对话历史
```

### 数据流转机制

**数据存储结构**:

```
sessions/{session_id}/
├── data/
│   ├── raw_data.csv              # 原始数据
│   ├── data_schema.json          # 数据结构
│   └── data_statistics.json      # 统计信息
├── conversations/
│   ├── history.json              # 对话历史（Redis）
│   └── context.json              # 对话上下文
├── analysis/
│   ├── query_plans/              # 查询计划
│   ├── analysis_results/         # 分析结果
│   └── insights/                 # 数据洞察
├── visualizations/
│   ├── charts/                   # 图表配置
│   └── metadata/                 # 图表元数据
├── quality/
│   ├── quality_report.json       # 质量报告
│   └── anomalies.json            # 异常数据
└── reports/
    ├── complete_report.json      # 完整报告
    └── report.html               # HTML报告
```

**Redis 缓存策略**:

```typescript
// 对话历史缓存
const CONVERSATION_KEY = `session:${sessionId}:conversation`;
const CONVERSATION_TTL = 7 * 24 * 60 * 60; // 7天

// 数据解析结果缓存
const DATA_SCHEMA_KEY = `session:${sessionId}:schema`;
const DATA_TTL = 24 * 60 * 60; // 24小时

// 分析结果缓存
const ANALYSIS_KEY = `session:${sessionId}:analysis:${queryHash}`;
const ANALYSIS_TTL = 60 * 60; // 1小时

// 会话元数据
const SESSION_META_KEY = `session:${sessionId}:meta`;
```

**错误处理和恢复**:

- 每个智能体执行失败时自动重试（最多3次）
- 详细错误日志记录到Redis
- 支持从任意节点恢复
- 数据一致性检查机制
- 优雅降级策略（降低分析复杂度）

---

## 🛠️ 技术实现

### 核心技术栈

**后端框架**:

- **Next.js 14+ (App Router)**: 全栈框架
- **TypeScript**: 类型安全
- **Redis + ioredis**: 对话历史和缓存存储

**AI 模型集成**:

- **DeepSeek Chat**: 主要对话和分析模型
- **结构化输出**: JSON Schema 约束
- **流式响应**: 实时反馈用户

**数据处理**:

- **pandas (Python)**: 数据分析核心引擎
- **NumPy**: 数值计算
- **scikit-learn**: 机器学习算法（异常检测、聚类）
- **Papa Parse**: CSV解析（前端）

**可视化**:

- **ECharts / Chart.js**: 图表库
- **D3.js**: 高级可视化（可选）
- **Recharts**: React图表组件

**文件存储**:

- **Vercel Blob Storage**: 文件上传存储
- **临时文件系统**: 数据处理缓存

### API 设计

**主要端点**:

```typescript
// 数据上传和解析
POST /api/data/upload
Request: FormData { file: File }
Response: {
  sessionId: string,
  schema: DataSchema,
  statistics: DataStatistics,
}

// 自然语言查询
POST /api/query/chat
Request: {
  sessionId: string,
  query: string,
  includeQuality?: boolean,
}
Response: {
  queryId: string,
  answer: string,
  visualizations?: ChartConfig[],
  insights?: Insight[],
}

// 数据质检
POST /api/quality/check
Request: {
  sessionId: string,
  rules?: QualityRule[],
}
Response: {
  qualityScore: number,
  issues: QualityIssue[],
  anomalies: Anomaly[],
}

// 生成完整报告
POST /api/report/generate
Request: {
  sessionId: string,
  includeQuality: boolean,
}
Response: {
  reportId: string,
  reportUrl: string,
}

// 获取对话历史
GET /api/session/:sessionId/history
Response: {
  messages: Message[],
  metadata: SessionMetadata,
}
```

**Agent 基类设计**:

```typescript
abstract class BaseAgent {
  abstract agentType: AgentType;
  abstract dependencies: AgentType[];

  abstract async execute(input: AgentInput): Promise<AgentOutput>;

  protected validateInput(input: unknown): boolean;
  protected preprocess(input: AgentInput): ProcessedInput;
  protected postprocess(output: unknown): AgentOutput;
  protected handleRetry(error: Error): Promise<void>;
}

// 示例：数据解析智能体
class DataParserAgent extends BaseAgent {
  agentType = 'data-parser';
  dependencies = [];

  async execute(input: { filePath: string }): Promise<DataParseResult> {
    // 1. 文件格式检测
    const format = await this.detectFormat(input.filePath);

    // 2. 数据读取和解析
    const dataFrame = await this.parseFile(input.filePath, format);

    // 3. Schema提取
    const schema = this.extractSchema(dataFrame);

    // 4. 统计计算
    const statistics = this.calculateStatistics(dataFrame);

    return { schema, statistics, rowCount: dataFrame.length };
  }
}

// 示例：查询处理智能体
class QueryProcessorAgent extends BaseAgent {
  agentType = 'query-processor';
  dependencies = ['data-parser'];

  async execute(input: QueryInput): Promise<QueryPlan> {
    // 1. 从Redis获取对话历史
    const history = await this.getConversationHistory(input.sessionId);

    // 2. 使用DeepSeek理解查询意图
    const intent = await this.analyzeIntent(input.query, history);

    // 3. 生成查询执行计划
    const plan = await this.generateQueryPlan(intent, input.schema);

    // 4. 更新对话历史到Redis
    await this.updateConversationHistory(input.sessionId, {
      query: input.query,
      intent,
      timestamp: Date.now(),
    });

    return plan;
  }

  private async getConversationHistory(sessionId: string): Promise<Message[]> {
    const key = `session:${sessionId}:conversation`;
    const history = await redis.lrange(key, 0, -1);
    return history.map(msg => JSON.parse(msg));
  }

  private async updateConversationHistory(
    sessionId: string,
    message: Message
  ): Promise<void> {
    const key = `session:${sessionId}:conversation`;
    await redis.rpush(key, JSON.stringify(message));
    await redis.expire(key, 7 * 24 * 60 * 60); // 7天过期
  }
}
```

---

## 📊 性能监控和优化

### 关键指标

**执行时间目标**:

- Data Parser: 5-10 秒（取决于文件大小）
- Query Processor: 1-2 秒（意图理解）
- Data Analyzer: 3-10 秒（取决于数据量和复杂度）
- Insight Generator: 2-5 秒（使用DeepSeek）
- Visualization Agent: 1-2 秒（图表配置生成）
- Quality Checker: 5-15 秒（全面质检）
- Report Merger: 2-3 秒
- **简单查询总计**: 10-20 秒
- **复杂分析总计**: 20-40 秒

**质量指标**:

- 数据解析成功率 > 98%
- 查询意图识别准确率 > 90%
- 可视化推荐准确率 > 85%
- 异常检测准确率 > 80%
- 用户满意度 > 85%

### 优化策略

**并行化处理**:

- Insight Generator 和 Visualization Agent 并行执行
- 多个图表配置并行生成
- 质检和分析可选并行

**缓存机制**:

```typescript
// 分析结果缓存
async function getCachedAnalysis(
  sessionId: string,
  queryHash: string
): Promise<AnalysisResult | null> {
  const key = `session:${sessionId}:analysis:${queryHash}`;
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
}

async function setCachedAnalysis(
  sessionId: string,
  queryHash: string,
  result: AnalysisResult
): Promise<void> {
  const key = `session:${sessionId}:analysis:${queryHash}`;
  await redis.setex(key, 3600, JSON.stringify(result)); // 1小时缓存
}

// 数据Schema缓存
async function cacheDataSchema(
  sessionId: string,
  schema: DataSchema
): Promise<void> {
  const key = `session:${sessionId}:schema`;
  await redis.setex(key, 86400, JSON.stringify(schema)); // 24小时
}
```

**数据处理优化**:

- 大数据集采样分析（>100万行）
- 增量数据处理
- 列式存储优化
- 索引加速查询

**模型调用优化**:

- 批量查询合并
- 流式响应提升体验
- 智能Prompt缓存
- 降级策略（复杂度自适应）

---

## 🔮 未来扩展

### v2.0 智能体规划

1. **SQL Generator (SQL生成器)**
   - 自动生成SQL查询
   - 支持多表关联分析
   - 数据库直连查询

2. **Prediction Agent (预测智能体)**
   - 时间序列预测
   - 回归分析
   - 分类预测

3. **Data Cleaner (数据清洗器)**
   - 自动数据清洗建议
   - 缺失值填充策略
   - 异常值处理

4. **Advanced Visualization (高级可视化)**
   - 3D可视化
   - 地理空间可视化
   - 交互式仪表板

5. **Export Agent (导出智能体)**
   - 导出Excel报告
   - 导出PPT演示文稿
   - 导出PDF文档

### 智能体能力增强

- **自学习机制**: 基于用户反馈优化分析策略
- **多数据源**: 支持数据库、API、实时数据流
- **协作分析**: 多用户协同数据探索
- **自然语言生成**: 更智能的洞察解读
- **领域适配**: 针对特定行业的预训练模板

---

## 📝 总结

本数据问答智能体系统通过专业化分工和协作，实现了数据分析和洞察的自动化。每个智能体专注于特定任务，通过标准化的接口和数据格式进行协作，确保了整个系统的高效性和可靠性。

**核心优势**:

- ✅ **自然语言交互**: 用户无需编写代码即可分析数据
- ✅ **智能洞察生成**: AI驱动的数据解读和建议
- ✅ **可视化自动化**: 自动选择和生成最佳图表
- ✅ **数据质量保障**: 全面的质检和异常检测
- ✅ **对话式分析**: 支持多轮对话的上下文理解
- ✅ **可扩展架构**: 易于添加新的分析能力

**技术亮点**:

- 🚀 **DeepSeek Chat**: 高质量的中文理解和生成
- 💾 **Redis缓存**: 高性能的对话历史存储
- 📊 **多维分析**: 描述性、对比性、预测性分析
- 🎨 **智能可视化**: 自适应的图表推荐
- 🔍 **深度质检**: ML驱动的异常检测

这种架构设计为数据分析提供了可靠、高效、易用的解决方案，让数据洞察触手可及。
