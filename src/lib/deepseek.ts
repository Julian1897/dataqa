/**
 * DeepSeek API 客户端
 * 用于调用 DeepSeek Chat API 实现智能问答
 */

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DeepSeekChatRequest {
  model: string;
  messages: DeepSeekMessage[];
  temperature?: number;
  max_tokens?: number;
}

export interface DeepSeekChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class DeepSeekClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.DEEPSEEK_API_KEY || '';
    this.baseUrl = process.env.DEEPSEEK_API_BASE_URL || 'https://api.deepseek.com/v1';

    if (!this.apiKey) {
      throw new Error('DEEPSEEK_API_KEY is not configured');
    }
  }

  /**
   * 调用 DeepSeek Chat API
   */
  async chat(messages: DeepSeekMessage[], options?: {
    temperature?: number;
    max_tokens?: number;
  }): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.max_tokens ?? 8192,
        } as DeepSeekChatRequest),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
      }

      const data: DeepSeekChatResponse = await response.json();

      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response from DeepSeek API');
      }

      return data.choices[0].message.content;
    } catch (error) {
      console.error('DeepSeek API call failed:', error);
      throw error;
    }
  }

  /**
   * 🔥 调用 DeepSeek Chat API（流式）
   */
  async chatStream(
    messages: DeepSeekMessage[],
    options: {
      temperature?: number;
      max_tokens?: number;
    },
    onChunk: (chunk: string) => void
  ): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.max_tokens ?? 8192,
          stream: true, // 🔥 启用流式响应
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body reader available');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || trimmedLine === 'data: [DONE]') continue;
          if (!trimmedLine.startsWith('data: ')) continue;

          try {
            const jsonStr = trimmedLine.slice(6); // 移除 'data: ' 前缀
            const parsed = JSON.parse(jsonStr);

            if (parsed.choices?.[0]?.delta?.content) {
              const chunk = parsed.choices[0].delta.content;
              onChunk(chunk);
            }
          } catch (parseError) {
            console.warn('Failed to parse SSE message:', trimmedLine);
          }
        }
      }
    } catch (error) {
      console.error('DeepSeek Stream API call failed:', error);
      throw error;
    }
  }

  /**
   * 数据分析专用提示词构建
   */
  buildDataAnalysisPrompt(
    userQuery: string,
    dataSchema: {
      columns: Array<{ name: string; type: string }>;
      rowCount: number;
      columnCount: number;
      dataSample?: any[]; // 🔥 添加数据样本参数
      useFullData?: boolean; // 🔥 新增：是否使用全部数据
    },
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): DeepSeekMessage[] {
    // 🔥 构建数据样本表格
    let dataSampleText = '';
    if (dataSchema.dataSample && dataSchema.dataSample.length > 0) {
      const sampleRows = dataSchema.dataSample.slice(0, 100); // 🔥 前100行（增加到100行）
      const columnNames = dataSchema.columns.map(col => col.name);

      dataSampleText = '\n\n【数据样本预览】（前100行实际数据）\n```\n';
      dataSampleText += columnNames.join(' | ') + '\n';
      dataSampleText += columnNames.map(() => '---').join(' | ') + '\n';

      sampleRows.forEach((row: any) => {
        const rowValues = columnNames.map((col: string) => {
          const value = row[col];
          return value !== null && value !== undefined ? String(value) : 'null';
        });
        dataSampleText += rowValues.join(' | ') + '\n';
      });

      dataSampleText += '```\n';
    }

    // 🔥 新增：全部数据说明
    const fullDataNotice = dataSchema.useFullData
      ? `\n⚠️ **重要说明**：系统将使用上传表格的**全部 ${dataSchema.rowCount.toLocaleString()} 行数据**进行分析和可视化，而不仅仅是上述样本。你的Python代码会自动处理完整数据集，因此可以基于全部数据进行统计和分析。\n`
      : `\n注意：以上展示前100行数据，实际数据集共有 ${dataSchema.rowCount.toLocaleString()} 行。\n`;

    const systemPrompt = `你是一个专业的数据分析助手，擅长帮助用户理解和分析数据表。

当前数据表信息：
- 总行数：${dataSchema.rowCount.toLocaleString()} 行
- 总列数：${dataSchema.columnCount} 列
- 数据列详情：
${dataSchema.columns.map(col => `  • ${col.name} (${col.type}类型)`).join('\n')}
${dataSampleText}
${fullDataNotice}

你的任务：
1. 理解用户的数据分析需求
2. 基于数据表结构和数据特征给出专业的分析
3. 使用清晰、专业、易懂的语言回答
4. ${dataSchema.useFullData ? '你的分析和可视化将基于全部数据，因此可以给出更准确的统计结果和洞察。' : '基于数据样本给出分析和洞察。'}

**关于数据可视化：**
当用户需要可视化时，你应该：
1. 分析数据特征，推荐最合适的图表类型（柱状图、折线图、散点图、箱线图、热力图等）
2. 生成专业的Python可视化代码，使用matplotlib和seaborn库
3. 代码必须包含完整的数据处理和图表绘制逻辑
4. 代码格式：在回复中用 \`\`\`python 和 \`\`\` 包裹代码块
5. 确保代码可以直接运行，包含必要的import语句

Python代码要求：
- 使用pandas处理数据（数据已经加载为df变量，${dataSchema.useFullData ? '包含全部数据' : '基于数据样本'}）
- 使用matplotlib.pyplot和seaborn绘图
- 图表必须包含标题、坐标轴标签、图例
- 中文字体已自动配置，无需设置
- **不要**包含plt.savefig()和plt.show()，系统会自动保存图片
- 只需要专注于数据处理和图表绘制逻辑
- ${dataSchema.useFullData ? '你的代码会自动处理全部数据，可以进行精确的统计分析（如均值、中位数、标准差等）' : '基于样本数据进行分析'}

重要：${dataSchema.useFullData ? '由于系统使用全部数据，你的统计分析结果将是准确的，可以放心使用完整的统计方法。' : '基于数据样本进行分析，注意样本的代表性。'}
`;

    const messages: DeepSeekMessage[] = [
      { role: 'system', content: systemPrompt }
    ];

    // 添加对话历史（最多保留最近5轮对话）
    if (conversationHistory && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-10); // 最近10条消息（5轮对话）
      recentHistory.forEach(msg => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
    }

    // 添加当前用户查询
    messages.push({
      role: 'user',
      content: userQuery
    });

    return messages;
  }
}
