# 🚀 DataQA 本地运行指南 (小白专用)

> **专为初学者设计的详细运行指南** | 如果遇到问题，请随时提问！

## 📋 运行前检查清单

在开始之前，请确保您已经完成以下准备：

- ✅ **已安装 Node.js** (版本 18.0.0 或更高)
- ✅ **已安装 Redis** (按照 README.md 中的说明安装)
- ✅ **已获取 DeepSeek API Key** (从 https://platform.deepseek.com/ 获取)
- ✅ **已配置环境变量** (.env.local 文件已创建并配置)

---

## 🔧 详细运行步骤

### 第1步：打开命令行/终端

#### Windows 用户：
1. 按 `Win + R` 键
2. 输入 `cmd` 或 `powershell` 并按回车
3. 或者使用 VS Code 的内置终端（推荐）

#### macOS/Linux 用户：
1. 打开"终端"应用
2. 或者使用 VS Code 的内置终端

### 第2步：进入项目目录

```bash
# 如果您不在项目目录中，请先进入
cd "d:\viber coding\Claude Code\dataqa"
```

### 第3步：检查 Redis 是否运行

```bash
# 检查 Redis 是否正在运行
redis-cli ping

# 如果返回 "PONG"，说明 Redis 正在运行
# 如果显示错误，请启动 Redis 服务：
# Windows: 在另一个终端运行 redis-server
# macOS: brew services start redis
# Linux: sudo systemctl start redis-server
```

### 第4步：检查环境变量

确保 `.env.local` 文件存在并包含以下内容：

```bash
# 查看环境变量文件
cat .env.local
```

文件内容应该类似这样：
```env
REDIS_URL=redis://localhost:6379
DEEPSEEK_API_KEY=sk-your-actual-api-key-here
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
```

### 第5步：启动项目

```bash
# 安装依赖（如果之前没有安装过）
npm install

# 启动开发服务器
npm run dev
```

### 第6步：验证项目运行

如果一切正常，您应该看到类似这样的输出：

```
▲ Next.js 14.0.0
- Local:        http://localhost:3000
- Environments: .env.local

✓ Ready in 2.7s
```

### 第7步：打开浏览器

1. 打开您的浏览器（Chrome、Edge、Firefox 等）
2. 访问：`http://localhost:3000`
3. 您应该能看到 DataQA 的登录页面

---

## 🎯 使用流程演示

### 1. 注册新用户账号
- 点击"注册"按钮
- 输入邮箱、密码和姓名
- 点击"创建账号"

### 2. 登录系统
- 使用刚注册的账号登录
- 成功后会跳转到主仪表板

### 3. 上传数据文件
- 点击"上传数据"标签
- 拖拽或选择 CSV/Excel/JSON 文件
- 等待文件解析完成
- 查看数据预览和质量报告
- 点击"开始分析"

### 4. 进行数据分析
- 切换到"智能对话"标签
- 输入自然语言查询，例如：
  - "显示销售额最高的10个产品"
  - "统计每个地区的平均订单金额"
  - "找出异常数据点"
- 查看AI生成的分析结果和图表

---

## 🛠️ 常见问题解决

### 问题1：Redis 连接失败

**错误信息**：`Redis connection failed`

**解决方案**：
```bash
# 1. 检查 Redis 是否安装
redis-cli --version

# 2. 启动 Redis 服务
redis-server

# 3. 在另一个终端测试连接
redis-cli ping
```

### 问题2：端口 3000 被占用

**错误信息**：`Port 3000 is already in use`

**解决方案**：
```bash
# 方法1：关闭占用端口的程序
# Windows:
netstat -ano | findstr :3000
# 然后使用 taskkill 关闭进程

# 方法2：使用其他端口
npm run dev -- -p 3001
# 然后访问 http://localhost:3001
```

### 问题3：DeepSeek API Key 无效

**错误信息**：`Invalid DeepSeek API key`

**解决方案**：
1. 检查 API Key 是否正确复制
2. 确保 API Key 前没有空格
3. 验证 API Key 是否有效且未过期

### 问题4：文件上传失败

**可能原因**：
- 文件格式不支持（仅支持 CSV、Excel、JSON）
- 文件大小超过 50MB
- 文件损坏或格式错误

**解决方案**：
1. 检查文件格式
2. 压缩文件或选择更小的文件
3. 尝试重新导出文件

### 问题5：Next.js 编译错误

**错误信息**：任何编译错误信息

**解决方案**：
```bash
# 1. 清除缓存
rm -rf .next

# 2. 重新安装依赖
rm -rf node_modules package-lock.json
npm install

# 3. 重新启动
npm run dev
```

---

## 📞 获取帮助

如果遇到其他问题，您可以：

1. **查看详细日志**：在终端中查看错误信息
2. **检查浏览器控制台**：按 F12 打开开发者工具
3. **重启所有服务**：
   - 关闭所有终端窗口
   - 确保 Redis 运行
   - 重新启动项目

---

## 🎉 成功运行的标志

当您看到以下内容时，说明项目已成功运行：

1. **终端显示**：
   ```
   ✓ Ready in X.Xs
   - Local: http://localhost:3000
   ```

2. **浏览器显示**：DataQA 登录页面

3. **功能正常**：
   - 可以注册/登录用户
   - 可以上传数据文件
   - 可以看到数据预览
   - Redis 连接正常

---

## 📝 快速测试命令

如果您想快速测试各个组件：

```bash
# 测试 Redis 连接
redis-cli ping

# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 查看项目依赖
npm list

# 检查环境变量
ls -la .env.local
```

---

## 🚀 下一步

项目成功运行后，您可以：

1. **上传真实数据**进行测试
2. **尝试不同的查询**体验AI分析
3. **探索数据可视化**功能
4. **查看系统日志**了解内部工作原理

**祝您使用愉快！** 🎊

如果还有任何问题，请随时提问！