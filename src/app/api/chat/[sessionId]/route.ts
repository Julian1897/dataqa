/**
 * 对话消息API
 * POST /api/chat/[sessionId] - 发送消息（流式响应）
 * GET /api/chat/[sessionId] - 获取对话历史
 */

import { NextRequest, NextResponse } from 'next/server';
import { ChatService } from '@/services/chat.service';
import { SessionService } from '@/services/session.service';
import { SendMessageInput } from '@/types/chat';
import { DeepSeekClient } from '@/lib/deepseek';

export async function POST(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const startTime = Date.now();

  try {
    const body: { content: string } = await request.json();
    const sessionId = params.sessionId;

    // 验证会话是否存在
    const session = await SessionService.getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      );
    }

    // 保存用户消息
    const userMessage = await ChatService.saveMessage(sessionId, 'user', body.content);

    // 获取对话历史（用于构建上下文）
    const chatHistory = await ChatService.getChatHistory(sessionId);
    const conversationHistory = chatHistory.messages
      .filter(msg => msg.id !== userMessage.id) // 排除刚保存的用户消息
      .map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

    // 🔥 创建流式响应
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const deepseek = new DeepSeekClient();

          // 构建数据分析上下文的Prompt（包含数据样本）
          const messages = deepseek.buildDataAnalysisPrompt(
            body.content,
            {
              columns: session.dataSchema.columns,
              rowCount: session.rowCount,
              columnCount: session.columnCount,
              dataSample: session.dataSchema.dataSample,
              useFullData: session.dataSchema?.useFullData || false, // 🔥 新增：传递是否使用全部数据
            },
            conversationHistory
          );

          // 🔥 发送用户消息ID
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'userMessage',
            data: userMessage
          })}\n\n`));

          let aiResponse = '';
          let aiError: string | undefined;

          // 🔥 调用DeepSeek流式API
          try {
            await deepseek.chatStream(messages, {
              temperature: 0.7,
              max_tokens: 8192,
            }, (chunk) => {
              aiResponse += chunk;
              // 发送流式文本块
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                type: 'textChunk',
                data: chunk
              })}\n\n`));
            });
          } catch (error) {
            console.error('DeepSeek API调用失败:', error);
            aiError = error instanceof Error ? error.message : '未知错误';
            aiResponse = `抱歉，AI服务暂时不可用。请稍后重试。\n错误信息: ${aiError}`;

            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'error',
              data: aiError
            })}\n\n`));
          }

          // 🔥 移除Python代码块（在保存消息前移除）
          if (aiResponse.includes('```python')) {
            aiResponse = aiResponse.replace(/```python[\s\S]*?```/g, '');
            aiResponse = aiResponse.replace(/```python[\s\S]*$/g, '');
            aiResponse = aiResponse.replace(/\n\n\n+/g, '\n\n').trim();
          }

          // 🔥 检测并执行Python可视化代码（在保存消息前执行）
          let visualizationImage: string | null = null;
          let pythonCodeMatch = aiResponse.match(/```python\n([\s\S]*?)```/);

          if (!pythonCodeMatch) {
            pythonCodeMatch = aiResponse.match(/```python\n([\s\S]*)/);
          }

          if (pythonCodeMatch && pythonCodeMatch[1]) {
            const pythonCode = pythonCodeMatch[1].trim();
            console.log('🐍 检测到Python代码，准备执行...');

            // 🔥 先通知前端移除Python代码块
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'removePythonCode',
              data: true
            })}\n\n`));

            try {
              // 🔥 使用相对路径而不是硬编码的localhost
              const baseUrl = process.env.NEXT_PUBLIC_APP_URL || '';
              const vizResponse = await fetch(`${baseUrl}/api/visualize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  sessionId,
                  pythonCode,
                  dataSample: session.dataSchema.dataSample
                }),
              });

              if (vizResponse.ok) {
                const vizData = await vizResponse.json();
                visualizationImage = vizData.imageUrl;
                console.log('✅ Python可视化执行成功，图片长度:', visualizationImage?.length);

                // 🔥 发送可视化图片
                console.log('📤 发送可视化图片到前端...');
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: 'visualization',
                  data: visualizationImage
                })}\n\n`));
                console.log('✅ 可视化图片已发送');
              } else {
                const errorData = await vizResponse.json();
                console.error('❌ Python可视化执行失败:', errorData.error);
                console.error('   详细信息:', errorData.details);

                // 🔥 发送错误消息给前端
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: 'error',
                  data: `可视化生成失败: ${errorData.error || '未知错误'}`
                })}\n\n`));
              }
            } catch (vizError) {
              console.error('❌ 可视化API调用失败:', vizError);

              // 🔥 发送错误消息给前端
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                type: 'error',
                data: `可视化服务不可用: ${vizError instanceof Error ? vizError.message : '未知错误'}`
              })}\n\n`));
            }
          }

          // 🔥 保存AI回复消息（在可视化生成后保存，确保包含visualizationImage）
          const processingTime = Date.now() - startTime;
          const assistantMessage = await ChatService.saveMessage(
            sessionId,
            'assistant',
            aiResponse,
            {
              error: aiError,
              processingTime,
              visualizationImage,
            }
          );

          console.log('✅ 消息已保存到Redis，包含可视化图片:', {
            messageId: assistantMessage.id,
            hasVisualization: !!visualizationImage,
            visualizationLength: visualizationImage?.length || 0
          });

          // 更新会话消息计数
          await SessionService.incrementMessageCount(sessionId);

          // 发送完成信号和消息ID
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'done',
            data: {
              assistantMessage,
              processingTime
            }
          })}\n\n`));

          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({
            type: 'error',
            data: error instanceof Error ? error.message : '未知错误'
          })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('发送消息失败:', error);
    return NextResponse.json(
      { error: '发送消息失败' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const sessionId = params.sessionId;

    // 验证会话是否存在
    const session = await SessionService.getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      );
    }

    const result = await ChatService.getChatHistory(sessionId);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('获取对话历史失败:', error);
    return NextResponse.json(
      { error: '获取对话历史失败' },
      { status: 500 }
    );
  }
}
