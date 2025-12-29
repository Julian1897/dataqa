# 可视化图表不显示 - 快速诊断指南

## 🚨 问题症状
对话页面中，AI 生成回复后没有显示可视化图表。

---

## 🔍 快速诊断步骤

### 步骤 1：检查浏览器控制台

**操作**：
1. 打开浏览器开发者工具（F12）
2. 切换到 **Console** 标签
3. 上传文件并发送需要可视化的消息

**正常情况下的日志**：
```javascript
🔥 前端收到可视化图片事件: {
  imageLength: 62145,
  preview: "data:image/png;base64,iVBORw0KGgo..."
}
✅ 可视化图片已添加到临时消息, 索引: 1
✅ 添加可视化图片到最终消息，长度: data:image/png;base64,iVBORw0KGgo...
🎨 消息包含可视化图片: {
  messageId: "xxx-xxx-xxx",
  imageLength: 62145,
  imagePreview: "data:image/png;base64,iVBORw0KGgo..."
}
```

**异常情况 A：没有看到任何可视化相关日志**
→ 可能原因：Python 代码没有生成，或生成失败
→ 解决方案：查看服务器日志（步骤 2）

**异常情况 B：看到 "⚠️ 未找到临时消息"**
→ 可能原因：消息流程异常
→ 解决方案：刷新页面重试

---

### 步骤 2：检查服务器日志

**操作**：
在运行 `npm run dev` 的终端窗口查看日志

**完整成功的日志流程**：
```
🎨 可视化API调用开始
✅ 会话验证成功: session-xxx
📂 从原始文件读取全部数据: uploads/abc123_sales.csv
💾 文件路径: D:\...\uploads\abc123_sales.csv
✅ 成功读取全部数据: 50000 行
📊 最终数据量: 50000 行
💾 保存数据到临时文件: 50000 行
🐍 Python代码长度: 1234
✅ 检测到Python命令: python
🐍 执行Python可视化代码...
✅ Python执行成功
📄 输出: SUCCESS: Visualization saved
✅ 图片生成成功，大小: 45.67 KB
✅ Python可视化执行成功，图片长度: 62145
📤 发送可视化图片到前端...
✅ 可视化图片已发送
✅ 消息已保存到Redis: {
  sessionId: 'session-xxx',
  messageId: 'msg-xxx',
  role: 'assistant',
  hasMetadata: true,
  hasVisualization: true,
  visualizationLength: 62145
}
```

**异常情况 A：没有看到 "🐍 检测到Python代码"**
→ 可能原因：AI 没有生成 Python 代码
→ 解决方案：
  - 明确要求生成可视化：`请生成数据可视化图表`
  - 检查 Prompt 是否包含可视化指令

**异常情况 B：看到 "❌ Python执行失败"**
→ 可能原因：Python 环境配置问题
→ 解决方案：运行 `node check-python-env.js`

**异常情况 C：看到 "❌ 图片文件未生成"**
→ 可能原因：Python 代码中没有绘图语句
→ 解决方案：检查 AI 生成的代码是否包含 `plt.plot()` 或 `sns.xxx()`

**异常情况 D：看到 "❌ Python可视化执行失败"**
→ 可能原因：API 调用失败
→ 解决方案：检查详细错误信息

---

### 步骤 3：检查网络请求

**操作**：
1. 打开浏览器开发者工具（F12）
2. 切换到 **Network** 标签
3. 筛选 **EventStream** 或 **XHR**
4. 查看 `/api/chat/[sessionId]` 请求

**检查项**：
- [ ] 请求状态是 `200 OK`
- [ ] 类型是 `text/event-stream`
- [ ] 可以看到多个 `data:` 事件

**点击请求后查看 Response**：
应该能看到：
```
data: {"type":"userMessage","data":{...}}

data: {"type":"textChunk","data":"这是"}

data: {"type":"textChunk","data":"数据"}

...

data: {"type":"visualization","data":"data:image/png;base64,..."}

data: {"type":"done","data":{...}}
```

**如果缺少 `visualization` 事件**：
→ 后端没有生成图片
→ 查看服务器日志（步骤 2）

---

## 🐛 常见问题和解决方案

### 问题 1：AI 没有生成 Python 代码

**症状**：回复只有文本，没有代码块

**原因**：
- Prompt 不够明确
- 数据样本为空或太小
- AI 不理解需要可视化

**解决方案**：
```
明确提问示例：
1. "请基于这个数据帮我生成一个专业且详细的具有可视化图表的数据洞察报告"
2. "请生成数据的可视化图表，包括折线图和柱状图"
3. "请可视化各列的数据分布"
```

---

### 问题 2：Python 代码生成了但图片没显示

**症状**：
- 服务器日志显示图片生成成功
- 但前端没有显示

**可能原因 A：前端没有收到 `visualization` 事件**
- 检查浏览器控制台（步骤 1）
- 检查 Network 标签（步骤 3）

**可能原因 B：前端接收到但没有渲染**
- 检查浏览器控制台是否有错误
- 查看 React 组件是否正确渲染

**可能原因 C：消息替换时丢失图片**
- 已修复：在前端 `chat-interface.tsx` 中添加了保留逻辑

---

### 问题 3：Python 执行失败

**症状**：
```
❌ Python执行失败!
   错误类型: 1
   标准错误: ModuleNotFoundError: No module named 'pandas'
```

**解决方案**：
```bash
# 安装必需的包
pip install pandas matplotlib seaborn

# 或使用清华源
pip install -i https://pypi.tuna.tsinghua.edu.cn/simple pandas matplotlib seaborn
```

---

### 问题 4：图片生成为空

**症状**：
```
❌ 图片文件未生成: D:\...\temp\viz_xxx.png
```

**可能原因**：
- Python 代码中没有 `plt.plot()` 或绘图语句
- 代码中有错误导致提前退出
- 数据为空或格式错误

**解决方案**：
1. 查看服务器日志中的 Python 代码
2. 确认代码包含绘图语句
3. 检查数据是否正确传递

---

## ✅ 完整的测试流程

### 测试 1：简单图表生成

1. **上传测试数据**：
   创建一个简单的 CSV 文件 `test.csv`：
   ```csv
   月份,销售额
   1月,100
   2月,150
   3月,120
   4月,180
   5月,200
   ```

2. **发送消息**：
   ```
   请生成销售额的折线图
   ```

3. **预期结果**：
   - ✅ 服务器日志显示 Python 执行成功
   - ✅ 图片生成成功
   - ✅ 前端显示折线图

---

### 测试 2：使用示例问题

在对话页面点击示例问题：
```
请基于这个数据帮我生成一个专业且详细的具有可视化图表的数据洞察报告
```

---

## 🔧 调试技巧

### 技巧 1：强制重新生成

刷新页面，重新上传文件，确保使用最新代码。

### 技巧 2：清除缓存

```bash
# 清除 Next.js 缓存
rm -rf .next

# 清除浏览器缓存
Ctrl + Shift + Delete
```

### 技巧 3：检查环境

```bash
# 运行 Python 环境诊断
node check-python-env.js

# 运行 Redis 连接测试
node test-redis-connection.js
```

---

## 📊 调试日志说明

### 前端日志（浏览器控制台）

| 日志 | 含义 |
|------|------|
| `🔥 前端收到可视化图片事件` | 收到后端发送的图片 |
| `✅ 可视化图片已添加到临时消息` | 图片已添加到临时消息对象 |
| `✅ 添加可视化图片到最终消息` | 图片已添加到最终保存的消息 |
| `🎨 消息包含可视化图片` | 消息组件检测到图片并准备渲染 |

### 服务器日志（终端）

| 日志 | 含义 |
|------|------|
| `🎨 可视化API调用开始` | 开始处理可视化请求 |
| `✅ 成功读取全部数据: X 行` | 从文件读取数据成功 |
| `✅ 检测到Python命令: python` | 找到 Python 解释器 |
| `✅ Python执行成功` | Python 脚本执行成功 |
| `✅ 图片生成成功，大小: X KB` | 图片文件生成成功 |
| `📤 发送可视化图片到前端...` | 开始发送图片数据 |
| `✅ 可视化图片已发送` | 图片数据已发送 |
| `✅ 消息已保存到Redis` | 消息已保存，包含图片数据 |

---

## 📞 获取帮助

如果以上步骤都无法解决问题，请提供：

1. **浏览器控制台完整日志**（F12 → Console）
2. **服务器终端完整日志**
3. **网络请求详情**（F12 → Network → `/api/chat/[sessionId]`）
4. **系统信息**：
   ```bash
   node --version
   python --version
   npm --version
   ```

---

## 🎯 快速检查清单

使用此清单快速排查：

### 服务器端
- [ ] Python 已安装（`python --version`）
- [ ] Python 依赖包已安装（pandas, matplotlib, seaborn）
- [ ] Redis 正在运行
- [ ] `uploads/` 文件夹存在且有写入权限
- [ ] `temp/` 文件夹存在且有写入权限

### 前端
- [ ] 浏览器控制台无错误
- [ ] Network 标签显示请求成功（200 OK）
- [ ] 可以看到 SSE 事件流
- [ ] `visualization` 事件存在

### 日志验证
- [ ] 服务器日志显示 "✅ 图片生成成功"
- [ ] 服务器日志显示 "✅ 可视化图片已发送"
- [ ] 服务器日志显示 "hasVisualization: true"
- [ ] 浏览器控制台显示 "🔥 前端收到可视化图片事件"

---

**最后更新**: 2025-12-29
