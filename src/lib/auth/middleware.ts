import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from './jwt';

// 认证中间件
export async function verifyAuth(request: NextRequest): Promise<{ userId: string; email: string; name?: string } | null> {
  try {
    // 从请求头获取Authorization令牌
    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      return null;
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>
    if (!token) {
      return null;
    }

    // 验证令牌
    const payload = verifyAccessToken(token);

    // 检查令牌是否在黑名单中
    // 这里可以实现黑名单检查逻辑

    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
    };
  } catch (error) {
    console.error('Auth verification failed:', error);
    return null;
  }
}

// 创建认证错误响应
export function createAuthErrorResponse(message: string = 'Unauthorized'): NextResponse {
  return NextResponse.json(
    { error: message },
    { status: 401 }
  );
}

// 创建权限错误响应
export function createForbiddenResponse(message: string = 'Forbidden'): NextResponse {
  return NextResponse.json(
    { error: message },
    { status: 403 }
  );
}

// 检查用户是否有权限访问特定资源
export async function checkResourcePermission(
  request: NextRequest,
  userId: string,
  resourceId: string,
  resourceType: 'dataset' | 'session' | 'message'
): Promise<boolean> {
  // 对于基本实现，检查用户是否是资源的所有者
  // 在实际应用中，这里可以实现更复杂的权限逻辑

  try {
    const auth = await verifyAuth(request);
    if (!auth || auth.userId !== userId) {
      return false;
    }

    // 检查用户是否是资源的所有者
    if (resourceType === 'dataset') {
      const datasetKey = `dataset:${resourceId}`;
      const datasetData = await RedisService.getObject(datasetKey);

      if (!datasetData || datasetData.userId !== userId) {
        return false;
      }
    } else if (resourceType === 'session') {
      const sessionKey = `session:${resourceId}`;
      const sessionData = await RedisService.getObject(sessionKey);

      if (!sessionData || sessionData.userId !== userId) {
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error('Permission check failed:', error);
    return false;
  }
}

// 检查用户是否可以访问自己的数据
export async function checkUserDataAccess(request: NextRequest): Promise<{ userId: string; email: string } | null> {
  return await verifyAuth(request);
}

// API装饰器：要求认证
export function withAuth(handler: (request: NextRequest, context: { userId: string }) => Promise<Response>) {
  return async (request: NextRequest) => {
    const auth = await verifyAuth(request);

    if (!auth) {
      return createAuthErrorResponse();
    }

    // 添加用户信息到请求上下文
    const context = { userId: auth.userId };

    return handler(request, context);
  };
}

// API装饰器：可选认证
export function withOptionalAuth(handler: (request: NextRequest, context: { userId?: string }) => Promise<Response>) {
  return async (request: NextRequest) => {
    const auth = await verifyAuth(request);
    const context = { userId: auth?.userId };

    return handler(request, context);
  };
}