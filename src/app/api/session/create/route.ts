/**
 * 创建会话API
 * POST /api/session/create
 */

import { NextRequest, NextResponse } from 'next/server';
import { SessionService } from '@/services/session.service';
import { CreateSessionInput } from '@/types/session';

export async function POST(request: NextRequest) {
  try {
    const body: CreateSessionInput = await request.json();

    // 验证必填字段
    if (!body.fileName || !body.dataSchema || body.rowCount === undefined || body.columnCount === undefined) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      );
    }

    // 创建会话
    const session = await SessionService.createSession(body);

    // 🔥 验证会话是否真的保存到了 Redis
    const savedSession = await SessionService.getSessionById(session.id);
    if (!savedSession) {
      console.error('❌ 会话创建失败：无法从 Redis 读取会话，Redis 连接可能有问题');
      return NextResponse.json(
        {
          error: '会话创建失败：Redis 服务不可用',
          details: '请确保 Redis 服务已启动并正常连接'
        },
        { status: 500 }
      );
    }

    console.log('✅ 会话创建并验证成功:', session.id);

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('创建会话失败:', error);
    return NextResponse.json(
      {
        error: '创建会话失败，请稍后重试',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}
