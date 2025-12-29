import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';
import { RedisService } from '@/lib/redis';
import { SessionService as MemorySessionService } from '@/services/session.service'; // 🔥 使用内存版本
import { ChatMessage } from '@/lib/services/session.service';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const { success } = await rateLimit.chat.limit(request.ip || 'anonymous');
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    // 验证用户身份
    const user = await verifyAuth(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { sessionId, query, context = {} } = body;

    if (!sessionId || !query) {
      return NextResponse.json(
        { error: 'Missing sessionId or query' },
        { status: 400 }
      );
    }

    // 获取会话信息
    const session = await MemorySessionService.getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    const startTime = Date.now();

    // 🔥 关键：获取会话的数据样本
    const dataSample = await MemorySessionService.getSessionDataSample(sessionId);

    console.log('📊 数据样本检查:', {
      sessionId,
      hasSample: !!dataSample,
      sampleSize: dataSample?.length || 0,
      firstRow: dataSample?.[0]
    });

    // 保存用户消息（简化版，直接存内存）
    const userMessage = {
      id: Date.now().toString(),
      sessionId,
      role: 'user' as const,
      content: query,
      timestamp: Date.now(),
      metadata: context,
    };

    // 构建AI分析prompt
    const analysisPrompt = buildAnalysisPrompt({
      query,
      dataSchema: session.dataSchema,
      dataSample, // 🔥 传递数据样本给prompt
      context,
    });

    // 调用AI服务
    const aiResponse = await callDeepSeekAPI(analysisPrompt);
    const { analysis, chartConfig, insights } = parseAIResponse(aiResponse);

    // 保存AI回复（简化版，直接存内存）
    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      sessionId,
      role: 'assistant' as const,
      content: analysis,
      timestamp: Date.now(),
      metadata: {
        processingTime: Date.now() - startTime,
        queryType: detectQueryType(query),
        visualizations: chartConfig ? [chartConfig.type] : [],
        insights,
      },
    };

    // 更新会话信息
    await MemorySessionService.incrementMessageCount(sessionId);

    return NextResponse.json({
      success: true,
      result: {
        userMessage,
        assistantMessage,
        analysis,
        chartConfig,
        insights,
        processingTime: Date.now() - startTime,
        tokenUsage: calculateTokens(aiResponse),
      }
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 验证用户身份（简化版）
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const limit = parseInt(searchParams.get('limit') || '50');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing sessionId' },
        { status: 400 }
      );
    }

    // 验证会话权限
    const session = await MemorySessionService.getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // 获取聊天消息（简化版，返回会话信息）
    return NextResponse.json({
      success: true,
      messages: [],
      session,
    });

  } catch (error) {
    console.error('Get chat messages error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function buildAnalysisPrompt({ query, dataSchema, dataSample, context }: any): string {
  const schemaInfo = dataSchema?.columns
    ?.map((col: any) => `- ${col.name} (${col.type})`)
    ?.join('\n') || '';

  // 格式化数据样本为表格形式
  let dataSampleText = '';
  if (dataSample && dataSample.length > 0) {
    // 限制展示前50行，避免prompt过长
    const sampleRows = dataSample.slice(0, 50);
    const columnNames = dataSchema?.columns?.map((col: any) => col.name) || [];

    // 构建表格头
    dataSampleText = '\n# 数据样本（前50行）\n';
    dataSampleText += '```\n';
    dataSampleText += columnNames.join(' | ') + '\n';
    dataSampleText += columnNames.map(() => '---').join(' | ') + '\n';

    // 构建数据行
    sampleRows.forEach((row: any) => {
      const rowValues = columnNames.map((col: string) => {
        const value = row[col];
        return value !== null && value !== undefined ? String(value) : 'null';
      });
      dataSampleText += rowValues.join(' | ') + '\n';
    });
    dataSampleText += '```\n';
    dataSampleText += `\n注意：以上仅展示前50行数据，实际数据集共有 ${dataSchema?.rowCount || 0} 行。\n`;
  } else {
    dataSampleText = '\n# 数据样本\n暂无数据样本\n';
  }

  return `作为数据分析助手，请分析以下用户查询：

# 数据表结构
${schemaInfo}

${dataSampleText}

# 用户查询
${query}

# 上下文信息
${JSON.stringify(context, null, 2)}

请基于以上数据样本提供：
1. 数据分析结果（可以直接引用样本数据中的具体值）
2. 适合的图表配置建议
3. 关键洞察和建议

请以JSON格式回复：
{
  "analysis": "详细的数据分析结果（可以包含具体的数据值和统计结果）",
  "chartConfig": {
    "type": "图表类型 (bar/line/pie/scatter)",
    "title": "图表标题",
    "xAxis": "X轴字段",
    "yAxis": "Y轴字段"
  },
  "insights": ["洞察1", "洞察2", "洞察3"]
}`;
}

async function callDeepSeekAPI(prompt: string): Promise<string> {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 8192,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function parseAIResponse(aiResponse: string) {
  try {
    // 尝试从AI响应中提取JSON
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      analysis: parsed.analysis || '数据分析完成',
      chartConfig: parsed.chartConfig,
      insights: parsed.insights || [],
    };
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return {
      analysis: aiResponse,
      chartConfig: null,
      insights: [],
    };
  }
}

function detectQueryType(query: string): string {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('统计') || lowerQuery.includes('计数') || lowerQuery.includes('数量')) {
    return 'aggregate';
  } else if (lowerQuery.includes('比较') || lowerQuery.includes('对比')) {
    return 'compare';
  } else if (lowerQuery.includes('趋势') || lowerQuery.includes('变化')) {
    return 'trend';
  } else if (lowerQuery.includes('筛选') || lowerQuery.includes('过滤') || lowerQuery.includes('查找')) {
    return 'filter';
  } else {
    return 'general';
  }
}

function calculateTokens(response: string): number {
  // 简单的Token估算
  return Math.ceil(response.length / 4);
}