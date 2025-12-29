/**
 * 会话详情API
 * GET /api/session/[id] - 获取会话详情
 * DELETE /api/session/[id] - 删除会话
 */

import { NextRequest, NextResponse } from 'next/server';
import { SessionService } from '@/services/session.service';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await SessionService.getSessionById(params.id);

    if (!session) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('获取会话详情失败:', error);
    return NextResponse.json(
      { error: '获取会话详情失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = await SessionService.deleteSession(params.id);

    if (!deleted) {
      return NextResponse.json(
        { error: '会话不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '会话已删除',
    });
  } catch (error) {
    console.error('删除会话失败:', error);
    return NextResponse.json(
      { error: '删除会话失败' },
      { status: 500 }
    );
  }
}
