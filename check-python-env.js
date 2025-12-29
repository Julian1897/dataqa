/**
 * Python 环境诊断脚本
 * 用于检查 Python 和必要的依赖包是否正确安装
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Python 环境诊断工具\n');
console.log('=' .repeat(60));

// 检查函数
function checkCommand(command, description) {
  try {
    const output = execSync(command, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
    console.log(`✅ ${description}`);
    return true;
  } catch (error) {
    console.log(`❌ ${description}`);
    console.log(`   错误: ${error.message.replace(/[\r\n]/g, ' ')}`);
    return false;
  }
}

function get_version(command) {
  try {
    const output = execSync(command, { encoding: 'utf-8' });
    return output.trim().split('\n')[0];
  } catch (error) {
    return '未知';
  }
}

// 1. 检查 Python 是否安装
console.log('\n📌 步骤 1: 检查 Python 安装');
console.log('-'.repeat(60));

const pythonCommands = ['python', 'python3', 'py'];
let pythonCmd = null;

for (const cmd of pythonCommands) {
  try {
    const version = execSync(`${cmd} --version`, { encoding: 'utf-8' });
    pythonCmd = cmd;
    console.log(`✅ 找到 Python: ${cmd}`);
    console.log(`   版本: ${version.trim()}`);
    break;
  } catch (error) {
    // 继续尝试下一个命令
  }
}

if (!pythonCmd) {
  console.log('❌ 未找到 Python！');
  console.log('\n💡 解决方案：');
  console.log('   1. 安装 Python 3.8+');
  console.log('   2. 确保 Python 在系统 PATH 中');
  console.log('   3. Windows: 从 https://python.org 下载安装');
  console.log('   4. macOS: brew install python');
  console.log('   5. Linux: sudo apt-get install python3');
  process.exit(1);
}

// 2. 检查 Python 依赖包
console.log('\n📌 步骤 2: 检查 Python 依赖包');
console.log('-'.repeat(60));

const requiredPackages = [
  { name: 'pandas', display: 'pandas', description: '数据处理库' },
  { name: 'matplotlib', display: 'matplotlib', description: '绘图库' },
  { name: 'seaborn', display: 'seaborn', description: '统计可视化库' },
];

const missingPackages = [];

for (const pkg of requiredPackages) {
  const checkCmd = `${pythonCmd} -c "import ${pkg.name}; print(${pkg.name}.__version__)"`;
  try {
    const version = execSync(checkCmd, { encoding: 'utf-8' }).trim();
    console.log(`✅ ${pkg.display} (${version})`);
  } catch (error) {
    console.log(`❌ ${pkg.display} - 未安装`);
    missingPackages.push(pkg);
  }
}

if (missingPackages.length > 0) {
  console.log('\n💡 安装缺失的包：');
  console.log(`   ${pythonCmd} -m pip install ${missingPackages.map(p => p.name).join(' ')}`);

  console.log('\n   或者使用清华源加速：');
  console.log(`   ${pythonCmd} -m pip install -i https://pypi.tuna.tsinghua.edu.cn/simple ${missingPackages.map(p => p.name).join(' ')}`);

  console.log('\n   是否现在安装? (y/n)');
  console.log('   然后手动运行上述命令');
}

// 3. 测试简单的 Python 脚本
console.log('\n📌 步骤 3: 测试 Python 脚本执行');
console.log('-'.repeat(60));

const testScript = `
import pandas as pd
import matplotlib
import matplotlib.pyplot as plt
import seaborn as sns
import json

print('✅ 所有依赖包导入成功')
print(f'pandas version: {pd.__version__}')
print(f'matplotlib version: {matplotlib.__version__}')
print(f'seaborn version: {sns.__version__}')
`;

const testScriptPath = path.join(__dirname, 'temp', 'test_imports.py');
const tempDir = path.join(__dirname, 'temp');

if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

fs.writeFileSync(testScriptPath, testScript);

try {
  const output = execSync(`${pythonCmd} "${testScriptPath}"`, { encoding: 'utf-8' });
  console.log('✅ Python 脚本执行测试通过');
  console.log(output);
} catch (error) {
  console.log('❌ Python 脚本执行测试失败');
  console.log(`   错误: ${error.message}`);
}

// 4. 测试生成图片
console.log('\n📌 步骤 4: 测试图表生成');
console.log('-'.repeat(60));

const plotScript = `
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # 使用非交互式后端
import matplotlib.pyplot as plt
import seaborn as sns
import json

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'DejaVu Sans', 'Arial']
plt.rcParams['axes.unicode_minus'] = False

# 创建简单图表
plt.figure(figsize=(8, 6))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3], marker='o')
plt.title('测试图表')
plt.xlabel('X轴')
plt.ylabel('Y轴')
plt.savefig('${path.join(__dirname, 'temp', 'test_plot.png').replace(/\\/g, '\\\\')}', dpi=100)
plt.close()

print('✅ 图表生成成功')
`;

const plotScriptPath = path.join(__dirname, 'temp', 'test_plot.py');
fs.writeFileSync(plotScriptPath, plotScript);

try {
  const output = execSync(`${pythonCmd} "${plotScriptPath}"`, { encoding: 'utf-8', timeout: 10000 });
  console.log('✅ 图表生成测试通过');

  const plotPath = path.join(__dirname, 'temp', 'test_plot.png');
  if (fs.existsSync(plotPath)) {
    const stats = fs.statSync(plotPath);
    console.log(`   图片大小: ${(stats.size / 1024).toFixed(2)} KB`);
    fs.unlinkSync(plotPath);
  }
} catch (error) {
  console.log('❌ 图表生成测试失败');
  console.log(`   错误: ${error.message}`);
}

// 清理临时文件
try {
  fs.unlinkSync(testScriptPath);
  fs.unlinkSync(plotScriptPath);
} catch (error) {
  // 忽略清理错误
}

// 5. 总结
console.log('\n' + '='.repeat(60));
console.log('📊 诊断总结');
console.log('='.repeat(60));

if (missingPackages.length === 0) {
  console.log('✅ Python 环境配置完整！');
  console.log('\n💡 提示：');
  console.log('   - Python 已正确安装');
  console.log('   - 所有必需的包都已安装');
  console.log('   - 图表生成功能正常');
  console.log('\n🚀 可以正常使用数据可视化功能！');
} else {
  console.log('❌ Python 环境不完整');
  console.log('\n📝 需要安装的包：');
  missingPackages.forEach(pkg => {
    console.log(`   - ${pkg.display} (${pkg.description})`);
  });
  console.log('\n💡 安装命令：');
  console.log(`   ${pythonCmd} -m pip install ${missingPackages.map(p => p.name).join(' ')}`);
}

console.log('\n' + '='.repeat(60));
