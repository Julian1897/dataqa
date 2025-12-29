import Redis from 'ioredis';

// Redis客户端配置
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  keyPrefix: 'dataqa:',
});

// Redis操作类
export class RedisService {
  private static instance: Redis;

  static getInstance(): Redis {
    if (!RedisService.instance) {
      RedisService.instance = redis;
    }
    return RedisService.instance;
  }

  // 错误处理
  private static handleError(error: any, operation: string): never {
    console.error(`Redis ${operation} error:`, error);
    throw new Error(`Redis ${operation} failed: ${error.message}`);
  }

  // 设置字符串值
  static async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      const client = RedisService.getInstance();
      if (ttl) {
        await client.setex(key, ttl, value);
      } else {
        await client.set(key, value);
      }
    } catch (error) {
      RedisService.handleError(error, 'set');
    }
  }

  // 获取字符串值
  static async get(key: string): Promise<string | null> {
    try {
      const client = RedisService.getInstance();
      return await client.get(key);
    } catch (error) {
      RedisService.handleError(error, 'get');
    }
  }

  // 设置对象值
  static async setObject(key: string, value: any, ttl?: number): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await RedisService.set(key, serializedValue, ttl);
    } catch (error) {
      RedisService.handleError(error, 'setObject');
    }
  }

  // 获取对象值
  static async getObject<T = any>(key: string): Promise<T | null> {
    try {
      const value = await RedisService.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      RedisService.handleError(error, 'getObject');
    }
  }

  // 删除键
  static async del(key: string): Promise<void> {
    try {
      const client = RedisService.getInstance();
      await client.del(key);
    } catch (error) {
      RedisService.handleError(error, 'del');
    }
  }

  // 检查键是否存在
  static async exists(key: string): Promise<boolean> {
    try {
      const client = RedisService.getInstance();
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      RedisService.handleError(error, 'exists');
    }
  }

  // 设置过期时间
  static async expire(key: string, ttl: number): Promise<void> {
    try {
      const client = RedisService.getInstance();
      await client.expire(key, ttl);
    } catch (error) {
      RedisService.handleError(error, 'expire');
    }
  }

  // 列表操作 - 左推
  static async lpush(key: string, ...values: string[]): Promise<number> {
    try {
      const client = RedisService.getInstance();
      return await client.lpush(key, ...values);
    } catch (error) {
      RedisService.handleError(error, 'lpush');
    }
  }

  // 列表操作 - 右推
  static async rpush(key: string, ...values: string[]): Promise<number> {
    try {
      const client = RedisService.getInstance();
      return await client.rpush(key, ...values);
    } catch (error) {
      RedisService.handleError(error, 'rpush');
    }
  }

  // 列表操作 - 左弹
  static async lpop(key: string): Promise<string | null> {
    try {
      const client = RedisService.getInstance();
      return await client.lpop(key);
    } catch (error) {
      RedisService.handleError(error, 'lpop');
    }
  }

  // 列表操作 - 范围获取
  static async lrange(key: string, start: number, stop: number): Promise<string[]> {
    try {
      const client = RedisService.getInstance();
      return await client.lrange(key, start, stop);
    } catch (error) {
      RedisService.handleError(error, 'lrange');
    }
  }

  // 列表操作 - 获取长度
  static async llen(key: string): Promise<number> {
    try {
      const client = RedisService.getInstance();
      return await client.llen(key);
    } catch (error) {
      RedisService.handleError(error, 'llen');
    }
  }

  // 哈希表操作 - 设置字段
  static async hset(key: string, field: string, value: string): Promise<number> {
    try {
      const client = RedisService.getInstance();
      return await client.hset(key, field, value);
    } catch (error) {
      RedisService.handleError(error, 'hset');
    }
  }

  // 哈希表操作 - 获取字段
  static async hget(key: string, field: string): Promise<string | null> {
    try {
      const client = RedisService.getInstance();
      return await client.hget(key, field);
    } catch (error) {
      RedisService.handleError(error, 'hget');
    }
  }

  // 哈希表操作 - 获取所有字段
  static async hgetall(key: string): Promise<Record<string, string>> {
    try {
      const client = RedisService.getInstance();
      return await client.hgetall(key);
    } catch (error) {
      RedisService.handleError(error, 'hgetall');
    }
  }

  // 哈希表操作 - 删除字段
  static async hdel(key: string, ...fields: string[]): Promise<number> {
    try {
      const client = RedisService.getInstance();
      return await client.hdel(key, ...fields);
    } catch (error) {
      RedisService.handleError(error, 'hdel');
    }
  }

  // 哈希表操作 - 检查字段是否存在
  static async hexists(key: string, field: string): Promise<boolean> {
    try {
      const client = RedisService.getInstance();
      const result = await client.hexists(key, field);
      return result === 1;
    } catch (error) {
      RedisService.handleError(error, 'hexists');
    }
  }

  // 批量设置
  static async mset(keyValues: Record<string, string>): Promise<string> {
    try {
      const client = RedisService.getInstance();
      const pairs = Object.entries(keyValues).flat();
      return await client.mset(...pairs);
    } catch (error) {
      RedisService.handleError(error, 'mset');
    }
  }

  // 模糊匹配键
  static async keys(pattern: string): Promise<string[]> {
    try {
      const client = RedisService.getInstance();
      return await client.keys(pattern);
    } catch (error) {
      RedisService.handleError(error, 'keys');
    }
  }

  // 创建Pipeline（用于批量操作）
  static createPipeline() {
    try {
      const client = RedisService.getInstance();
      return client.pipeline();
    } catch (error) {
      RedisService.handleError(error, 'createPipeline');
    }
  }

  // 测试Redis连接
  static async ping(): Promise<string> {
    try {
      const client = RedisService.getInstance();
      return await client.ping();
    } catch (error) {
      RedisService.handleError(error, 'ping');
    }
  }

  // 关闭连接
  static async disconnect(): Promise<void> {
    try {
      const client = RedisService.getInstance();
      await client.quit();
    } catch (error) {
      console.error('Redis disconnect error:', error);
    }
  }
}

export default RedisService;