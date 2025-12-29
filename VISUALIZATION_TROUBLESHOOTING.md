# 可视化图表不显示 - 故障排查指南

## 🚨 问题症状
在对话页面发送消息后，AI生成的可视化图表没有在前端显示。

---

## 🔍 问题诊断流程

### 第一步：运行Python环境诊断
```bash
node check-python-env.js
```

这个脚本会自动检查：
- ✅ Python 是否已安装
- ✅ Python 版本是否兼容
- ✅ 必需的依赖包是否已安装（pandas, matplotlib, seaborn）
- ✅ 图表生成功能是否正常

**诊断输出示例：**
```
✅ 找到 Python: python
   版本: Python 3.11.0
✅ pandas (2.0.3)
✅ matplotlib (3.7.2)
✅ seaborn (0.12.2)
✅ Python 脚本执行测试通过
✅ 图表生成测试通过
   图片大小: 12.45 KB
```

---

### 第二步：检查浏览器控制台

1. **打开浏览器开发者工具**（F12 或 Ctrl+Shift+I）
2. **切换到 Console 标签**
3. **查找错误信息**

#### 可能的错误类型：

**A. WebSocket/SSE 连接错误**
```
Failed to load resource: the server responded with a status of 404
EventSource's response has a MIME type ("text/json") that is not "text/event-stream"
```
**解决方案**：检查后端日志，确认API路由正确配置

**B. 前端渲染错误**
```
Error: Invalid prop `visualizationImage` supplied to MessageItem
Warning: Each child in a list should have a unique "key" prop
```
**解决方案**：检查React组件props传递

**C. 图片加载错误**
```
Failed to load resource: net::ERR_INVALID_URL
```
**解决方案**：检查图片URL格式（应该是 `data:image/png;base64,...`）

---

### 第三步：检查服务器日志

在Next.js开发服务器的终端中查找关键日志：

#### 正常流程的日志：
```
🎨 可视化API调用开始
✅ 会话验证成功: session-xxx
📊 数据样本大小: 100
📁 创建临时文件夹: D:\...\temp
📝 临时文件路径: { ... }
💾 保存数据样本: 100 行
🐍 Python代码长度: 1234
✅ 检测到Python命令: python
🐍 执行Python可视化代码...
✅ Python执行成功
📄 输出: SUCCESS: Visualization saved
✅ 图片生成成功，大小: 45.67 KB
✅ Python可视化执行成功，图片长度: 62145
```

#### 错误流程的日志：
```
❌ Python执行失败!
   错误类型: ENOENT
   标准输出: (无)
   标准错误: (无)
```
或
```
❌ Python执行失败!
   错误类型: 1
   标准错误: ModuleNotFoundError: No module named 'pandas'
```

---

## 🛠️ 常见问题和解决方案

### 问题 1：Python 未安装或不在 PATH 中

**症状**：
```
❌ Python执行失败!
   错误类型: ENOENT
```

**解决方案**：

#### Windows:
1. **下载 Python**：访问 https://www.python.org/downloads/
2. **安装时勾选**："Add Python to PATH"
3. **验证安装**：
   ```bash
   python --version
   # 或
   py --version
   ```

#### macOS:
```bash
# 使用 Homebrew 安装
brew install python

# 验证安装
python3 --version
```

#### Linux:
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install python3 python3-pip

# 验证安装
python3 --version
```

---

### 问题 2：Python 依赖包缺失

**症状**：
```
❌ Python执行失败!
   错误类型: 1
   标准错误: ModuleNotFoundError: No module named 'pandas'
```

**解决方案**：

#### 安装所有必需的包：
```bash
# 基础安装
pip install pandas matplotlib seaborn

# 或使用清华源加速（推荐国内用户）
pip install -i https://pypi.tuna.tsinghua.edu.cn/simple pandas matplotlib seaborn

# 验证安装
python -c "import pandas; print(pandas.__version__)"
python -c "import matplotlib; print(matplotlib.__version__)"
python -c "import seaborn; print(seaborn.__version__)"
```

#### Windows 特殊说明：
如果提示 `pip` 不是内部或外部命令，使用：
```bash
python -m pip install pandas matplotlib seaborn
# 或
py -m pip install pandas matplotlib seaborn
```

---

### 问题 3：中文字体不显示

**症状**：
图表中的中文显示为方块 ▯▯▯

**解决方案**：

#### Windows:
1. **下载 SimHei 字体**（通常已安装）
2. **清除 matplotlib 缓存**：
   ```bash
   # 删除缓存文件夹
   rm -rf ~/.matplotlib
   # Windows: C:\Users\你的用户名\.matplotlib
   ```

#### macOS:
```bash
# 安装中文字体
brew install --cask font-source-han-sans

# 更新 matplotlib 配置
python -c "import matplotlib; print(matplotlib.get_cachedir())"
# 删除缓存文件夹中的内容
```

#### Linux (Ubuntu):
```bash
# 安装中文字体
sudo apt-get install fonts-wqy-zenhei

# 清除缓存
rm -rf ~/.matplotlib
```

---

### 问题 4：temp 文件夹权限问题

**症状**：
```
Error: EACCES: permission denied, mkdir '.../temp'
```

**解决方案**：

#### 手动创建 temp 文件夹：
```bash
# Windows (在项目根目录)
mkdir temp

# macOS/Linux
mkdir temp && chmod 755 temp
```

#### 或修改代码中的路径：
在 `src/app/api/visualize/route.ts` 中，将临时文件夹改为系统临时目录：
```typescript
// const tempDir = path.join(process.cwd(), 'temp');
const tempDir = path.join(process.cwd(), '..', 'temp');
```

---

### 问题 5：Redis 连接失败导致会话不存在

**症状**：
```
会话不存在
```

**解决方案**：
参考 `TROUBLESHOOTING.md` 中的 Redis 配置指南。

---

### 问题 6：AI 没有生成 Python 代码

**症状**：
消息内容没有可视化，只有文本回复

**可能原因**：
- AI 没有识别到需要生成图表
- Prompt 中没有明确要求可视化
- 数据样本为空或太小

**解决方案**：
1. **明确要求可视化**：
   ```
   请生成数据可视化图表，包括折线图和柱状图
   ```

2. **检查数据样本**：
   在服务器日志中查找：
   ```
   📊 数据样本大小: 100
   ```
   如果为 0，说明数据样本没有正确传递

3. **调整 AI Prompt**：
   在 `src/lib/deepseek.ts` 的 `buildDataAnalysisPrompt` 方法中，明确要求生成 Python 可视化代码

---

## 🧪 测试可视化功能

### 方法 1：使用示例问题测试
在对话页面点击：
- "请基于这个数据帮我生成一个专业且详细的具有可视化图表的数据洞察报告"

### 方法 2：手动测试 Python 脚本
创建测试文件 `test_viz.py`：
```python
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import json

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'DejaVu Sans', 'Arial']
plt.rcParams['axes.unicode_minus'] = False

# 创建测试数据
data = {
    'x': [1, 2, 3, 4, 5],
    'y': [10, 15, 13, 17, 20]
}

# 绘制图表
plt.figure(figsize=(8, 6))
plt.plot(data['x'], data['y'], marker='o', linewidth=2)
plt.title('测试图表')
plt.xlabel('X轴')
plt.ylabel('Y轴')
plt.grid(True, alpha=0.3)
plt.savefig('test_output.png', dpi=150, bbox_inches='tight')
plt.close()

print('✅ 测试图表已生成: test_output.png')
```

运行测试：
```bash
python test_viz.py
```

应该生成 `test_output.png` 文件。

---

## 📋 完整的检查清单

使用此清单逐步排查问题：

- [ ] 运行 `node check-python-env.js` 并通过所有检查
- [ ] Python 版本 >= 3.8
- [ ] pandas 已安装
- [ ] matplotlib 已安装
- [ ] seaborn 已安装
- [ ] temp 文件夹存在且有写入权限
- [ ] 浏览器控制台无错误
- [ ] 服务器日志显示 "✅ Python可视化执行成功"
- [ ] 日志显示图片长度（例如："图片长度: 62145"）
- [ ] 消息的 `metadata.visualizationImage` 字段存在

---

## 🔧 高级调试

### 启用详细日志

在 `src/app/api/chat/[sessionId]/route.ts` 中，已有详细的日志输出。

查看完整的服务器日志：
```
🎨 可视化API调用开始
✅ 会话验证成功: session-xxx
📊 数据样本大小: 1000
...（更多日志）
✅ Python可视化执行成功，图片长度: 123456
```

### 检查消息元数据

在浏览器控制台执行：
```javascript
// 查看最后一条消息的元数据
const messages = document.querySelector('[class*="message"]');
console.log(messages);
```

或在 `message-item.tsx` 的第14行添加日志：
```typescript
const hasVisualization = message.metadata?.visualizationImage;
console.log('🔍 消息可视化状态:', {
  messageId: message.id,
  hasVisualization,
  metadata: message.metadata
});
```

---

## 💡 最佳实践

1. **定期运行诊断脚本**：
   ```bash
   node check-python-env.js
   ```

2. **使用虚拟环境**（推荐）：
   ```bash
   # 创建虚拟环境
   python -m venv venv

   # 激活虚拟环境
   # Windows
   venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate

   # 安装依赖
   pip install pandas matplotlib seaborn
   ```

3. **固定依赖版本**：
   创建 `requirements.txt`：
   ```
   pandas==2.0.3
   matplotlib==3.7.2
   seaborn==0.12.2
   ```

4. **监控 temp 文件夹大小**：
   定期清理临时文件，防止磁盘空间不足

---

## 📞 获取帮助

如果以上方案都无法解决问题：

1. **收集诊断信息**：
   - 运行 `node check-python-env.js` 的完整输出
   - 浏览器控制台的错误信息
   - 服务器终端的完整日志
   - Python 版本：`python --version`
   - 操作系统版本

2. **检查相关文档**：
   - `TROUBLESHOOTING.md` - Redis 连接问题
   - `CLAUDE.md` - 项目配置指南
   - `README.md` - 项目说明

3. **验证环境**：
   - Node.js 版本 >= 18.0.0
   - Next.js 版本 >= 14.0.0
   - Redis 服务正常运行

---

**最后更新**: 2025-12-29
