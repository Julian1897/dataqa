import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';
import { SessionService } from '@/lib/services/session.service';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(request: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    // Rate limiting
    const { success } = await rateLimit.general.limit(request.ip || 'anonymous');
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

    const { sessionId } = params;

    // 获取会话详情
    const session = await SessionService.getSession(sessionId);
    if (!session || session.userId !== user.userId) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // 获取会话统计信息
    const stats = await SessionService.getSessionStats(sessionId);

    return NextResponse.json({
      success: true,
      session,
      stats,
    });

  } catch (error) {
    console.error('Get session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    // Rate limiting
    const { success } = await rateLimit.general.limit(request.ip || 'anonymous');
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

    const { sessionId } = params;
    const body = await request.json();
    const { title, dataSchema, isActive } = body;

    // 验证会话权限
    const existingSession = await SessionService.getSession(sessionId);
    if (!existingSession || existingSession.userId !== user.userId) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // 更新会话
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (isActive !== undefined) updateData.isActive = isActive;

    const success = await SessionService.updateSession(sessionId, updateData);

    // 如果提供了数据架构，更新数据架构
    if (dataSchema) {
      await SessionService.setSessionDataSchema(sessionId, dataSchema);
    }

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to update session' },
        { status: 500 }
      );
    }

    // 获取更新后的会话信息
    const updatedSession = await SessionService.getSession(sessionId);

    return NextResponse.json({
      success: true,
      session: updatedSession,
    });

  } catch (error) {
    console.error('Update session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    // Rate limiting
    const { success } = await rateLimit.general.limit(request.ip || 'anonymous');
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

    const { sessionId } = params;

    // 删除会话
    const success = await SessionService.deleteSession(sessionId, user.userId);

    if (!success) {
      return NextResponse.json(
        { error: 'Session not found or deletion failed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Session deleted successfully',
    });

  } catch (error) {
    console.error('Delete session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}