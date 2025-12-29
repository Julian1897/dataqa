# 问题诊断和解决方案

## 🚨 问题：上传表格后提示"会话不存在"

### 症状
上传数据文件后，页面跳转到聊天页面时显示"会话不存在"错误。

---

## 🔍 问题原因

**根本原因**：**Redis 服务未启动或连接失败**

详细流程：
1. 文件上传后，系统尝试创建会话并保存到 Redis
2. 由于 Redis 连接失败，会话数据未成功保存
3. 跳转到聊天页面时，系统从 Redis 读取会话失败
4. 显示"会话不存在"错误

---

## ✅ 解决方案

### 方案 1：启动 Redis 服务（推荐）

#### Windows
```bash
# 方法 1: 通过服务管理器
1. 按 Win+R，输入 services.msc
2. 找到 Redis 服务，右键启动

# 方法 2: 命令行启动
redis-server

# 方法 3: 指定配置文件启动
redis-server "C:\Program Files\Redis\redis.windows.conf"
```

#### macOS
```bash
# 使用 Homebrew
brew install redis
brew services start redis

# 或手动启动
redis-server /usr/local/etc/redis.conf
```

#### Linux (Ubuntu/Debian)
```bash
# 安装 Redis
sudo apt-get update
sudo apt-get install redis-server

# 启动 Redis
sudo systemctl start redis-server

# 设置开机自启
sudo systemctl enable redis-server
```

#### WSL (Windows Subsystem for Linux)
```bash
# 在 WSL 中
sudo apt-get install redis-server
sudo service redis-server start
```

---

### 方案 2：验证 Redis 连接

#### 使用测试脚本
```bash
# 安装依赖（如果还没安装）
npm install dotenv ioredis

# 运行测试脚本
node test-redis-connection.js
```

#### 手动测试 Redis
```bash
# 启动 Redis CLI
redis-cli

# 测试 PING
127.0.0.1:6379> PING
PONG

# 测试读写
127.0.0.1:6379> SET test "hello"
OK
127.0.0.1:6379> GET test
"hello"
```

---

### 方案 3：检查环境变量配置

确保 `.env.local` 文件中 Redis 配置正确：

```bash
# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=           # 如果设置了密码，填写这里
REDIS_DB=0
```

默认情况下，Redis 不需要密码。如果设置了密码，确保 `REDIS_PASSWORD` 与 Redis 配置文件中的 `requirepass` 一致。

---

### 方案 4：修复代码中的错误处理

已完成以下修复：

#### 1. 会话创建 API (`src/app/api/session/create/route.ts`)
- 添加了 Redis 验证逻辑
- 会话创建后立即验证是否成功保存到 Redis
- 如果 Redis 不可用，返回明确的错误信息

#### 2. 主页面错误提示 (`src/app/page.tsx`)
- 改进了错误处理逻辑
- 提供更详细的错误信息和解决方案
- 特别是针对 Redis 连接问题的提示

---

## 📋 完整的故障排查步骤

### 1. 检查 Redis 是否运行
```bash
# 检查 Redis 进程
# Windows
tasklist | findstr redis

# macOS/Linux
ps aux | grep redis

# 或检查端口占用
# Windows
netstat -ano | findstr :6379

# macOS/Linux
lsof -i :6379
```

### 2. 测试 Redis 连接
```bash
# 运行测试脚本
node test-redis-connection.js
```

### 3. 检查 Redis 日志
```bash
# 查看 Redis 日志文件（位置取决于安装方式）
# Windows: C:\Program Files\Redis\redis.log
# macOS/Linux: /var/log/redis/redis-server.log
```

### 4. 验证环境变量
```bash
# 查看 .env.local 文件
cat .env.local | grep REDIS
```

### 5. 重启开发服务器
```bash
# 停止当前开发服务器 (Ctrl+C)
# 重新启动
npm run dev
```

---

## 🎯 快速修复检查清单

- [ ] Redis 服务已启动
- [ ] Redis 端口 6379 可访问
- [ ] `.env.local` 文件配置正确
- [ ] 运行 `test-redis-connection.js` 测试通过
- [ ] 重启了 Next.js 开发服务器
- [ ] 清除了浏览器缓存（可选）

---

## 💡 预防措施

### 1. 添加 Redis 健康检查
在应用启动时检查 Redis 连接状态：

```typescript
// src/lib/redis/health-check.ts
import { RedisService } from './index';

export async function checkRedisHealth(): Promise<boolean> {
  try {
    await RedisService.ping();
    console.log('✅ Redis 连接正常');
    return true;
  } catch (error) {
    console.error('❌ Redis 连接失败:', error);
    return false;
  }
}
```

### 2. 在应用启动时验证
```typescript
// src/app/layout.tsx 或 middleware
import { checkRedisHealth } from '@/lib/redis/health-check';

// 在开发环境启动时检查
if (process.env.NODE_ENV === 'development') {
  checkRedisHealth().then(isHealthy => {
    if (!isHealthy) {
      console.warn('⚠️ 警告: Redis 服务不可用，会话功能可能无法正常工作');
    }
  });
}
```

### 3. 添加监控和告警
- 监控 Redis 连接状态
- 记录 Redis 操作失败日志
- 在 Dashboard 中显示 Redis 状态

---

## 📞 获取帮助

如果以上方案都无法解决问题：

1. 检查完整的错误日志（Next.js 控制台 + Redis 日志）
2. 确认 Redis 版本兼容性（推荐 Redis 6.0+）
3. 检查系统资源（内存、磁盘空间）
4. 查看防火墙和网络配置

---

## 🔗 相关文档

- [Redis 官方文档](https://redis.io/documentation)
- [ioredis 文档](https://github.com/luin/ioredis)
- [Next.js 环境变量配置](https://nextjs.org/docs/basic-features/environment-variables)

---

**最后更新**: 2025-12-29
