# 数据问答智能体系统 (DataQA)
![alt text](data智能体整体框架.png)

> **版本**: v1.0.0
> **描述**: 基于AI驱动的智能数据分析与问答系统
> **技术栈**: Next.js 14 + TypeScript + Redis + DeepSeek + Web Workers

---

## 📖 项目简介

DataQA是一个零代码数据分析平台，用户可以通过自然语言对话的方式进行数据查询和分析，系统自动生成包含可视化图表的详细数据洞察报告。

### ✨ 核心特性

- 🤖 **智能对话**: 自然语言数据查询，支持多轮对话和上下文理解
- 📊 **智能可视化**: 自动生成最适合的图表类型（柱状图、折线图、饼图等）
- 📁 **多格式支持**: CSV、Excel (.xlsx/.xls)、JSON文件格式
- 🔍 **数据质量检测**: 自动检测数据质量问题并提供改进建议
- 🚀 **高性能**: 前端文件解析，无服务器超时风险
- 🔒 **安全可靠**: JWT认证 + Redis存储，数据安全有保障

---

## 📸 页面截图

### 系统架构概览

![alt text](data智能体整体框架.png)

**多智能体协同架构**: 图示展示了DataQA系统的整体技术架构，采用模块化的多智能体设计模式。系统通过数据解析智能体、查询处理智能体、数据分析智能体、洞察生成智能体、可视化智能体、质量检查智能体和报告整合智能体七大核心组件的协同工作，实现从数据文件上传到智能洞察报告生成的端到端自动化分析流程。

---

### 功能界面展示

#### 1️⃣ 智能首页 - 数据接入入口

![DataQA系统首页](data智能体-首页.png)

**用户交互中心**: 首页作为用户与系统交互的第一触点，提供了直观的数据文件上传界面。用户可通过拖拽或点击上传方式，快速导入本地CSV、Excel (.xlsx/.xls) 或 JSON格式的数据文件。系统采用Web Workers技术在浏览器端完成文件解析，实现零服务器负载的数据预处理，支持最大50MB的大文件处理。上传完成后，系统自动进行数据质量评估、结构识别和元数据提取，为后续的智能问答奠定数据基础。

**核心功能亮点**:
- 📤 **多格式文件支持**: 一键上传CSV、Excel、JSON等主流数据格式
- ⚡ **前端实时解析**: 基于Web Workers的浏览器端并行处理，无服务器超时风险
- 🔍 **自动数据洞察**: 智能识别数据类型、字段关系和质量评分
- 💾 **会话持久化**: 基于Redis的对话历史管理，支持跨时段数据分析

---

#### 2️⃣ 历史记录管理 - 会话追溯

![历史会话记录](data智能体-历史记录.png)

**完整的数据分析足迹**: 历史记录模块提供用户所有数据分析会话的集中化管理。系统以时间轴形式展示历史会话列表，每个会话卡片包含数据集名称、创建时间、对话轮次、分析类型和关键洞察摘要。用户可快速检索历史会话，一键恢复之前的分析上下文，支持跨会话的数据对比和趋势分析。Redis存储引擎确保会话数据的高可用性和7天自动过期策略，在保障数据安全的同时优化存储效率。

**核心功能亮点**:
- 🗂️ **智能会话分类**: 按数据集类型、分析时间、对话深度自动归档
- 🔄 **上下文恢复**: 一键恢复历史会话的完整对话上下文和数据schema
- 📊 **会话统计分析**: 可视化展示用户分析习惯和热门数据集
- 🏷️ **标签化管理**: 支持自定义标签和智能推荐，快速定位目标会话

---

#### 3️⃣ 智能对话工作台 - 专业数据问答界面

![数据问答对话页面](data智能体-对话页.png)

**人机协作分析平台**: 对话页面是DataQA系统的核心交互界面，采用分屏设计布局，左侧为数据预览和schema展示区，右侧为智能对话交互区。用户可随时查看原始数据结构，同时通过自然语言与AI分析助手进行多轮对话。系统内置的查询理解引擎基于DeepSeek大语言模型，能够精准解析用户的复杂查询意图，包括数据过滤、聚合统计、趋势分析、异常检测等多种分析类型。对话界面支持流式响应渲染，提供打字机效果的实时反馈，让分析过程更加透明流畅。

**核心功能亮点**:
- 💬 **自然语言交互**: 支持中文复杂查询句式，无需编写SQL或代码
- 🎯 **上下文感知**: AI智能体自动维护对话历史，支持指代消解和多轮追问
- 📋 **数据实时预览**: 内置虚拟滚动表格组件，流畅展示百万级数据行
- ⚙️ **智能提示补全**: 基于数据schema的查询建议，降低用户学习成本

---

#### 4️⃣ AI驱动的数据分析洞察

![智能数据分析示例](data智能体-数据问答.png)

**深度数据智能分析**: 图示展示了DataQA系统的AI分析能力在实际应用场景中的表现。当用户提出诸如"分析销售额的区域分布特征"或"找出异常的交易记录"等复杂问题时，系统会启动多智能体协同分析流程:

1. **查询理解智能体**: 解析用户自然语言，提取分析目标、筛选条件和聚合维度
2. **数据分析智能体**: 基于pandas进行数据清洗、特征提取和统计计算
3. **洞察生成智能体**: 识别数据中的模式、趋势、异常和关联关系，生成业务洞察
4. **可视化智能体**: 根据数据特征自动推荐最优图表类型（柱状图、折线图、热力图等）

系统返回的分析结果包含三部分: **数据摘要表格**、**交互式可视化图表**和**文字版洞察报告**。用户可基于初步结果继续深入追问，形成渐进式探索分析闭环。所有分析过程均在秒级完成，大幅提升数据决策效率。

**核心功能亮点**:
- 🤖 **多智能体编排**: 7大专业智能体流水线作业，确保分析深度和准确性
- 📈 **智能可视化推荐**: 根据数据维度和度量类型，自动选择最佳图表方案
- 🔬 **异常检测**: 基于统计学和机器学习方法的自动异常值识别
- 💡 **业务洞察生成**: AI自动生成数据解读和业务建议，降低专业门槛
- 🎨 **交互式图表**: 支持图表缩放、筛选、导出，满足报告制作需求

## 🚀 快速开始

### 环境要求

- **Node.js**: 18.0.0 或更高版本
- **Redis**: 6.0.0 或更高版本
- **操作系统**: Windows 10/11, macOS, Linux

### 1. 安装依赖

```bash
# 克隆项目
git clone <your-repo-url>
cd dataqa

# 安装项目依赖
npm install
```

### 2. 安装和配置Redis

#### Windows用户

```bash
# 方式1: 使用Chocolatey (推荐)
choco install redis-64

# 方式2: 使用WSL (Windows Subsystem for Linux)
# 1. 安装WSL
wsl --install
# 2. 在WSL中安装Redis
sudo apt-get update
sudo apt-get install redis-server

# 方式3: 下载Redis for Windows
# 访问 https://github.com/microsoftarchive/redis/releases
# 下载并运行Redis服务
```

#### macOS用户

```bash
# 使用Homebrew
brew install redis

# 启动Redis服务
brew services start redis
```

#### Linux用户

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install redis-server

# 启动Redis服务
sudo systemctl start redis-server
```

### 3. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env.local

# 编辑环境变量文件
# Windows (使用记事本或VS Code)
notepad .env.local

# macOS/Linux
nano .env.local
```

在 `.env.local` 文件中配置以下内容：

```env
# Redis配置 (必需)
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# DeepSeek AI配置 (必需)
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# JWT配置 (必需)
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars

# 应用配置 (可选)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_MAX_FILE_SIZE=52428800
NEXT_PUBLIC_APP_NAME=DataQA
```

**获取DeepSeek API密钥**:
1. 访问 [DeepSeek官网](https://platform.deepseek.com/)
2. 注册账号并登录
3. 进入API管理页面创建API密钥
4. 将密钥复制到 `DEEPSEEK_API_KEY` 环境变量中

### 4. 启动开发服务器

```bash
# 启动Redis服务 (如果尚未启动)
redis-server

# 启动Next.js开发服务器
npm run dev
```

访问 http://localhost:3000 查看应用。

---

## 📁 项目结构

```
dataqa/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API路由
│   │   │   ├── auth/         # 认证相关API
│   │   │   ├── data/         # 数据管理API
│   │   │   ├── chat/         # 聊天对话API
│   │   │   └── sessions/     # 会话管理API
│   │   └── (dashboard)/      # 页面组件
│   ├── components/            # React组件
│   │   ├── ui/               # 基础UI组件
│   │   └── features/         # 功能组件
│   │       ├── data-upload/  # 文件上传组件
│   │       ├── chat/         # 聊天界面组件
│   │       └── charts/       # 图表组件
│   ├── lib/                   # 工具库
│   │   ├── auth/             # 认证相关
│   │   ├── redis/            # Redis客户端
│   │   ├── services/         # 业务服务
│   │   └── utils/            # 通用工具
│   ├── hooks/                 # React Hooks
│   │   ├── use-auth.ts       # 认证Hook
│   │   └── use-sessions.ts   # 会话管理Hook
│   └── types/                 # TypeScript类型定义
├── public/                    # 静态文件
├── .env.example              # 环境变量模板
└── package.json              # 项目依赖
```

---

## 🔧 开发指南

### 添加新功能

1. **API开发**: 在 `src/app/api/` 下创建新的路由
2. **组件开发**: 在 `src/components/features/` 下创建功能组件
3. **服务层**: 在 `src/lib/services/` 下创建业务服务
4. **类型定义**: 在 `src/types/` 下定义相关类型

### 代码规范

- 使用TypeScript进行类型安全开发
- 遵循ESLint和Prettier代码格式化规范
- 组件使用PascalCase命名
- 文件和函数使用camelCase命名

### 调试技巧

```bash
# 查看Redis连接状态
redis-cli ping

# 查看Redis中的数据
redis-cli keys "*"

# 启用详细日志
DEBUG=* npm run dev

# 类型检查
npm run type-check
```

---

## 📊 使用流程

### 1. 用户注册/登录
- 访问系统首页
- 点击注册创建新账号
- 使用邮箱和密码登录

### 2. 上传数据文件
- 点击"上传数据"按钮
- 选择或拖拽CSV、Excel、JSON文件
- 系统自动解析并显示数据预览
- 确认数据无误后点击"开始分析"

### 3. 智能数据分析
- 在聊天框输入自然语言查询
- 例如："显示销售额最高的10个产品"
- 系统实时生成分析结果和可视化图表
- 基于结果继续提问或要求深入分析

### 4. 查看洞察报告
- 系统自动整理分析要点
- 查看结构化的数据洞察
- 导出图表或分享分析结果

---

## 🛠️ 常见问题解决

### Redis连接问题

**问题**: `Redis connection failed`
**解决方案**:
```bash
# 检查Redis是否运行
redis-cli ping

# 如果没有运行，启动Redis
redis-server

# 检查端口是否被占用
netstat -an | grep 6379
```

### 端口占用问题

**问题**: `Port 3000 is already in use`
**解决方案**:
```bash
# 查找占用端口的进程
lsof -ti:3000

# 终止进程
kill -9 $(lsof -ti:3000)

# 或者使用其他端口
npm run dev -- -p 3001
```

### 依赖安装问题

**问题**: `npm install failed`
**解决方案**:
```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules和package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

### 文件上传失败

**问题**: 文件上传过程中出现错误
**解决方案**:
- 检查文件格式是否支持（CSV、Excel、JSON）
- 确保文件大小不超过50MB
- 检查文件是否损坏或格式正确

---

## 📝 API文档

### 认证API

```typescript
# 用户注册
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}

# 用户登录
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### 数据管理API

```typescript
# 保存数据元数据
POST /api/data/metadata
{
  "datasetName": "销售数据",
  "filePath": "uploads/sales_data.csv",
  "fileSize": 1024000,
  "rowCount": 1000,
  "columnCount": 5,
  "dataSchema": {...},
  "qualityScore": 95.5
}
```

### 聊天分析API

```typescript
# 发送分析查询
POST /api/chat/ask
{
  "sessionId": "session-uuid",
  "query": "显示各地区的销售额",
  "context": {}
}
```

---

## 🔒 安全考虑

- 所有API请求都需要JWT认证
- 数据在传输过程中使用HTTPS加密
- Redis中的敏感数据会定期过期
- 文件上传大小和格式限制
- SQL注入防护和输入验证

---

## 📈 性能优化

- 前端文件解析，避免服务器超时
- Redis缓存热门查询结果
- 图表懒加载和虚拟滚动
- API响应时间监控和优化

---

## 🤝 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

---

## 💬 技术支持

如果您在使用过程中遇到问题，请：

1. 查看本文档的常见问题部分
2. 检查GitHub Issues页面
3. 提交新的Issue描述您的问题
4. 联系技术支持团队

**祝您使用愉快！** 🎉