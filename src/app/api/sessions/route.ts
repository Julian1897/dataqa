import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth/middleware';
import { SessionService } from '@/lib/services/session.service';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');

    let sessions;

    if (search) {
      // 搜索会话
      sessions = await SessionService.searchUserSessions(user.userId, search, limit);
    } else {
      // 获取用户的所有会话
      sessions = await SessionService.getUserSessions(user.userId, limit);
    }

    return NextResponse.json({
      success: true,
      sessions,
    });

  } catch (error) {
    console.error('Get sessions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { title, datasetId } = body;

    // 创建新会话
    const session = await SessionService.createSession(user.userId, title);

    // 如果提供了数据集ID，关联数据集到会话
    if (datasetId) {
      // 这里可以添加关联数据集的逻辑
      // 例如：将数据集的信息加载到会话中
      try {
        const datasetKey = `dataset:${datasetId}`;
        const dataset = await require('@/lib/redis').RedisService.getObject(datasetKey);

        if (dataset && dataset.userId === user.userId) {
          await SessionService.setSessionDataSchema(session.id, {
            columns: dataset.dataSchema?.columns || [],
            rowCount: dataset.rowCount,
            fileSize: dataset.fileSize,
            fileName: dataset.name,
            fileType: dataset.name.split('.').pop() || 'unknown',
          });
        }
      } catch (error) {
        console.error('Failed to associate dataset with session:', error);
      }
    }

    return NextResponse.json({
      success: true,
      session,
    }, { status: 201 });

  } catch (error) {
    console.error('Create session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}