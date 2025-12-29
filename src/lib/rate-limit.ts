import { RedisService } from './redis';

interface RateLimitConfig {
  windowMs: number; // 时间窗口（毫秒）
  maxRequests: number; // 最大请求数
}

class RateLimiter {
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  async limit(identifier: string): Promise<{ success: boolean; limit: number; remaining: number; resetTime: number }> {
    const key = `rate_limit:${identifier}`;
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // 使用Redis有序集合来跟踪请求时间
    const pipeline = RedisService.createPipeline();

    // 移除过期的请求记录
    pipeline.zremrangebyscore(key, 0, windowStart);

    // 添加当前请求
    pipeline.zadd(key, now, `${now}-${Math.random()}`);

    // 获取当前窗口内的请求数
    pipeline.zcard(key);

    // 设置过期时间
    pipeline.expire(key, Math.ceil(this.config.windowMs / 1000));

    const results = await pipeline.exec();
    const currentRequests = results?.[2]?.[1] as number || 0;

    const success = currentRequests <= this.config.maxRequests;
    const remaining = Math.max(0, this.config.maxRequests - currentRequests);
    const resetTime = now + this.config.windowMs;

    return {
      success,
      limit: this.config.maxRequests,
      remaining,
      resetTime,
    };
  }
}

// 预设的限流规则
export const rateLimit = {
  // 认证相关API：每分钟5次请求
  auth: new RateLimiter({
    windowMs: 60 * 1000, // 1分钟
    maxRequests: 5,
  }),

  // 一般API：每分钟100次请求
  general: new RateLimiter({
    windowMs: 60 * 1000, // 1分钟
    maxRequests: 100,
  }),

  // 文件上传：每分钟10次请求
  upload: new RateLimiter({
    windowMs: 60 * 1000, // 1分钟
    maxRequests: 10,
  }),

  // 聊天查询：每分钟30次请求
  chat: new RateLimiter({
    windowMs: 60 * 1000, // 1分钟
    maxRequests: 30,
  }),
};

// 默认限流器（用于没有特定规则的API）
export const defaultRateLimit = rateLimit.general;