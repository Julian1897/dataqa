/**
 * Python可视化执行API
 * POST /api/visualize - 执行Python代码并返回图片
 */

import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import { SessionService } from '@/services/session.service';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  console.log('🎨 可视化API调用开始');
  try {
    const body = await request.json();
    const { sessionId, pythonCode, dataSample } = body;

    if (!pythonCode) {
      console.error('❌ 缺少Python代码');
      return NextResponse.json(
        { error: 'Missing Python code' },
        { status: 400 }
      );
    }

    // 验证会话存在
    const session = await SessionService.getSessionById(sessionId);
    if (!session) {
      console.error('❌ 会话不存在:', sessionId);
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    console.log('✅ 会话验证成功:', sessionId);

    // 🔥 获取数据：优先使用文件路径读取全部数据，否则使用样本
    let fullData: any[] = [];
    const filePath = session.dataSchema?.filePath;
    const useFullData = session.dataSchema?.useFullData;

    if (useFullData && filePath) {
      console.log('📂 从原始文件读取全部数据:', filePath);
      console.log('💾 文件路径:', path.join(process.cwd(), filePath));

      try {
        // 根据文件扩展名选择读取方式
        const fileExtension = path.extname(filePath).toLowerCase();
        const fullPath = path.join(process.cwd(), filePath);

        if (!fs.existsSync(fullPath)) {
          console.warn('⚠️ 文件不存在，使用数据样本');
          fullData = dataSample || session.dataSchema.dataSample || [];
        } else {
          if (fileExtension === '.csv') {
            // 读取CSV文件
            const csvContent = fs.readFileSync(fullPath, 'utf-8');
            const lines = csvContent.split('\n').filter(line => line.trim());

            if (lines.length > 0) {
              const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

              for (let i = 1; i < lines.length; i++) {
                const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                if (values.length === headers.length) {
                  const row: any = {};
                  headers.forEach((header, index) => {
                    row[header] = values[index];
                  });
                  fullData.push(row);
                }
              }
            }
          } else if (fileExtension === '.json') {
            // 读取JSON文件
            const jsonContent = fs.readFileSync(fullPath, 'utf-8');
            fullData = JSON.parse(jsonContent);

            // 如果是数组包装，提取数据
            if (!Array.isArray(fullData) && fullData.data) {
              fullData = fullData.data;
            }
          } else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
            // Excel文件：使用数据样本（暂不支持直接读取Excel）
            console.log('⚠️ Excel文件暂不支持直接读取，使用数据样本');
            fullData = dataSample || session.dataSchema.dataSample || [];
          }

          console.log('✅ 成功读取全部数据:', fullData.length, '行');
        }
      } catch (readError) {
        console.error('❌ 读取文件失败:', readError);
        console.log('📊 回退到使用数据样本');
        fullData = dataSample || session.dataSchema.dataSample || [];
      }
    } else {
      console.log('📊 使用数据样本（未设置useFullData标志）');
      fullData = dataSample || session.dataSchema.dataSample || [];
    }

    console.log('📊 最终数据量:', fullData.length, '行');

    // 创建临时文件夹
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
      console.log('📁 创建临时文件夹:', tempDir);
    }

    // 生成唯一的文件名
    const timestamp = Date.now();
    const dataFilePath = path.join(tempDir, `data_${timestamp}.json`);
    const scriptFilePath = path.join(tempDir, `script_${timestamp}.py`);
    const outputImagePath = path.join(tempDir, `viz_${timestamp}.png`);

    console.log('📝 临时文件路径:', { dataFilePath, scriptFilePath, outputImagePath });

    // 保存数据到JSON文件（使用全部数据）
    const dataToSave = fullData;
    console.log('💾 保存数据到临时文件:', dataToSave.length, '行');
    fs.writeFileSync(dataFilePath, JSON.stringify(dataToSave, null, 2));

    // 清理用户代码：移除plt.savefig()和plt.show()调用
    let cleanedPythonCode = pythonCode
      .replace(/plt\.savefig\([^)]*\)/g, '# plt.savefig() removed (handled by system)')
      .replace(/plt\.show\(\)/g, '# plt.show() removed (not needed in server environment)');

    console.log('🐍 Python代码长度:', cleanedPythonCode.length);

    // 构建完整的Python脚本
    const fullPythonCode = `
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import json
import warnings
warnings.filterwarnings('ignore')

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei', 'DejaVu Sans', 'Arial']
plt.rcParams['axes.unicode_minus'] = False

# 读取数据
with open('${dataFilePath.replace(/\\/g, '\\\\')}', 'r', encoding='utf-8') as f:
    data_list = json.load(f)

# 转换为DataFrame
df = pd.DataFrame(data_list)

# 用户代码
${cleanedPythonCode}

# 保存图片
plt.savefig('${outputImagePath.replace(/\\/g, '\\\\')}', dpi=300, bbox_inches='tight')
plt.close()

print('SUCCESS: Visualization saved')
`;

    // 保存Python脚本
    fs.writeFileSync(scriptFilePath, fullPythonCode);

    // 执行Python脚本
    console.log('🐍 执行Python可视化代码...');

    let execResult;
    try {
      // 🔥 尝试多个 Python 命令
      const pythonCommands = ['python', 'python3', 'py'];
      let pythonCmd = 'python'; // 默认
      let lastError = null;

      // 检测可用的 Python 命令
      for (const cmd of pythonCommands) {
        try {
          execSync(`${cmd} --version`, { stdio: ['pipe', 'pipe', 'pipe'] });
          pythonCmd = cmd;
          console.log('✅ 检测到Python命令:', cmd);
          break;
        } catch (error) {
          // 继续尝试下一个
        }
      }

      execResult = await execAsync(`"${pythonCmd}" "${scriptFilePath}"`, {
        timeout: 30000, // 30秒超时
        maxBuffer: 10 * 1024 * 1024, // 10MB缓冲区
        windowsHide: true,
      });
      console.log('✅ Python执行成功');
      console.log('📄 输出:', execResult.stdout?.substring(0, 200));
    } catch (execError: any) {
      console.error('❌ Python执行失败!');
      console.error('   错误类型:', execError.code || 'UNKNOWN');
      console.error('   标准输出:', execError.stdout || '(无)');
      console.error('   标准错误:', execError.stderr || '(无)');

      // 清理临时文件
      cleanupFiles([dataFilePath, scriptFilePath, outputImagePath]);

      // 🔥 提供更详细的错误信息
      let errorMessage = 'Python execution failed';
      let errorDetails = execError.stderr || execError.message;

      if (execError.code === 'ENOENT') {
        errorMessage = 'Python未安装或不在PATH中';
        errorDetails = '请确保Python已安装并添加到系统PATH环境变量中';
      } else if (execError.killed && execError.signal === 'SIGTERM') {
        errorMessage = 'Python执行超时';
        errorDetails = '脚本执行超过30秒，已被终止';
      } else if (execError.stderr && execError.stderr.includes('ModuleNotFoundError')) {
        errorMessage = 'Python依赖包缺失';
        const match = execError.stderr.match(/No module named '([^']+)'/);
        if (match) {
          errorDetails = `缺少包: ${match[1]}。请运行: pip install ${match[1]}`;
        }
      }

      return NextResponse.json(
        {
          error: errorMessage,
          details: errorDetails,
          stdout: execResult?.stdout,
          stderr: execError.stderr
        },
        { status: 500 }
      );
    }

    // 检查图片是否生成
    if (!fs.existsSync(outputImagePath)) {
      console.error('❌ 图片文件未生成:', outputImagePath);
      cleanupFiles([dataFilePath, scriptFilePath]);
      return NextResponse.json(
        {
          error: 'Visualization image not generated',
          details: 'Python脚本执行完成，但未生成图片文件。请检查代码中是否包含plt.show()或图表绘制语句。'
        },
        { status: 500 }
      );
    }

    // 读取图片并转换为Base64
    const imageBuffer = fs.readFileSync(outputImagePath);
    const imageBase64 = imageBuffer.toString('base64');
    const imageDataUrl = `data:image/png;base64,${imageBase64}`;

    console.log('✅ 图片生成成功，大小:', (imageBuffer.length / 1024).toFixed(2), 'KB');

    // 清理临时文件
    cleanupFiles([dataFilePath, scriptFilePath, outputImagePath]);

    return NextResponse.json({
      success: true,
      imageUrl: imageDataUrl,
      stdout: execResult.stdout,
    });

  } catch (error) {
    console.error('❌ Visualization API error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}

// 清理临时文件
function cleanupFiles(filePaths: string[]) {
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('Failed to delete temp file:', filePath, error);
    }
  });
}
