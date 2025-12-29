/**
 * 获取会话列表API
 * GET /api/session/list
 */

import { NextResponse } from 'next/server';
import { SessionService } from '@/services/session.service';

export async function GET() {
  try {
    const result = await SessionService.getSessionList();

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('获取会话列表失败:', error);
    return NextResponse.json(
      { error: '获取会话列表失败' },
      { status: 500 }
    );
  }
}
