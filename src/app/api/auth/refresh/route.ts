import { NextRequest, NextResponse } from 'next/server';
import { JWTUtils } from '@/lib/auth/jwt';
import { AuthService } from '@/lib/auth/auth-service';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const { success } = await rateLimit.limit(request.ip || 'anonymous');
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { refreshToken } = body;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required' },
        { status: 400 }
      );
    }

    // 验证刷新令牌并生成新的令牌对
    const newTokens = await JWTUtils.refreshAccessToken(refreshToken);

    // 从刷新令牌中获取用户信息
    const payload = JWTUtils.verifyRefreshToken(refreshToken);
    const user = await AuthService.findUserById(payload.userId);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        subscriptionPlan: user.subscriptionPlan,
      },
      tokens: newTokens,
    });

  } catch (error) {
    console.error('Token refresh error:', error);

    if (error instanceof Error) {
      if (error.message.includes('Invalid') || error.message.includes('expired')) {
        return NextResponse.json(
          { error: 'Invalid or expired refresh token' },
          { status: 401 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}