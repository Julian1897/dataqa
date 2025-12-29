import RedisService from './index';

// 缓存键生成器
export class CacheKeys {
  // 用户相关
  static user(userId: string): string {
    return `user:${userId}`;
  }

  static userSessions(userId: string): string {
    return `user:${userId}:sessions`;
  }

  static userProfile(userId: string): string {
    return `user:${userId}:profile`;
  }

  // 会话相关
  static session(sessionId: string): string {
    return `session:${sessionId}`;
  }

  static sessionMessages(sessionId: string): string {
    return `session:${sessionId}:messages`;
  }

  static sessionContext(sessionId: string): string {
    return `session:${sessionId}:context`;
  }

  // 数据集相关
  static dataset(datasetId: string): string {
    return `dataset:${datasetId}`;
  }

  static datasetMetadata(datasetId: string): string {
    return `dataset:${datasetId}:metadata`;
  }

  static datasetSchema(datasetId: string): string {
    return `dataset:${datasetId}:schema`;
  }

  static datasetData(datasetId: string): string {
    return `dataset:${datasetId}:data`;
  }

  // 用户数据集列表
  static userDatasets(userId: string): string {
    return `user:${userId}:datasets`;
  }

  // 分析结果缓存
  static analysisResult(datasetId: string, queryHash: string): string {
    return `analysis:${datasetId}:${queryHash}`;
  }

  static analysisCache(sessionId: string): string {
    return `session:${sessionId}:analysis_cache`;
  }

  // 上传临时数据
  static uploadTemp(uploadId: string): string {
    return `upload:${uploadId}`;
  }

  static uploadProgress(uploadId: string): string {
    return `upload:${uploadId}:progress`;
  }

  // 聊天建议
  static chatSuggestions(sessionId: string): string {
    return `chat:${sessionId}:suggestions`;
  }

  // 用户偏好设置
  static userPreferences(userId: string): string {
    return `user:${userId}:preferences`;
  }

  // API限流
  static rateLimit(userId: string, endpoint: string): string {
    return `ratelimit:${userId}:${endpoint}`;
  }

  // 系统配置
  static systemConfig(): string {
    return 'system:config';
  }

  // 统计数据
  static stats(type: string): string {
    return `stats:${type}`;
  }
}

// 缓存TTL配置（秒）
export const CacheTTL = {
  // 用户相关
  USER: 60 * 60 * 24 * 7,        // 7天
  USER_SESSIONS: 60 * 60 * 24 * 7, // 7天
  USER_PROFILE: 60 * 60 * 24 * 7, // 7天

  // 会话相关
  SESSION: 60 * 60 * 24 * 7,      // 7天
  SESSION_MESSAGES: 60 * 60 * 24 * 7, // 7天
  SESSION_CONTEXT: 60 * 60 * 24 * 7, // 7天

  // 数据集相关
  DATASET: 60 * 60 * 24 * 30,    // 30天
  DATASET_METADATA: 60 * 60 * 24 * 30, // 30天
  DATASET_SCHEMA: 60 * 60 * 24 * 30, // 30天
  DATASET_DATA: 60 * 60 * 24 * 7,  // 7天

  // 分析结果
  ANALYSIS_RESULT: 60 * 60 * 2,    // 2小时
  ANALYSIS_CACHE: 60 * 60,         // 1小时

  // 临时数据
  UPLOAD_TEMP: 60 * 30,           // 30分钟
  UPLOAD_PROGRESS: 60 * 10,      // 10分钟

  // 聊天建议
  CHAT_SUGGESTIONS: 60 * 15,     // 15分钟

  // 限流
  RATE_LIMIT: 60,                 // 1分钟

  // 系统配置
  SYSTEM_CONFIG: 60 * 60 * 24,    // 1天
} as const;

// 缓存管理器
export class CacheManager {
  // 用户缓存管理
  static async setUser(userId: string, userData: any): Promise<void> {
    await RedisService.setObject(CacheKeys.user(userId), userData, CacheTTL.USER);
  }

  static async getUser(userId: string): Promise<any> {
    return await RedisService.getObject(CacheKeys.user(userId));
  }

  static async deleteUser(userId: string): Promise<void> {
    // 删除用户相关的所有缓存
    const keys = [
      CacheKeys.user(userId),
      CacheKeys.userSessions(userId),
      CacheKeys.userProfile(userId),
      CacheKeys.userDatasets(userId),
      CacheKeys.userPreferences(userId),
    ];

    for (const key of keys) {
      await RedisService.del(key);
    }
  }

  // 会话管理
  static async setSession(sessionId: string, sessionData: any): Promise<void> {
    await RedisService.setObject(CacheKeys.session(sessionId), sessionData, CacheTTL.SESSION);
  }

  static async getSession(sessionId: string): Promise<any> {
    return await RedisService.getObject(CacheKeys.session(sessionId));
  }

  static async addSessionMessage(sessionId: string, message: any): Promise<void> {
    const messageKey = CacheKeys.sessionMessages(sessionId);
    await RedisService.rpush(messageKey, JSON.stringify(message));
    await RedisService.expire(messageKey, CacheTTL.SESSION_MESSAGES);
  }

  static async getSessionMessages(sessionId: string, limit: number = 50): Promise<any[]> {
    const messageKey = CacheKeys.sessionMessages(sessionId);
    const messages = await RedisService.lrange(messageKey, -limit, -1);
    return messages.map(msg => JSON.parse(msg));
  }

  static async deleteSession(sessionId: string): Promise<void> {
    const keys = [
      CacheKeys.session(sessionId),
      CacheKeys.sessionMessages(sessionId),
      CacheKeys.sessionContext(sessionId),
      CacheKeys.analysisCache(sessionId),
      CacheKeys.chatSuggestions(sessionId),
    ];

    for (const key of keys) {
      await RedisService.del(key);
    }
  }

  // 数据集管理
  static async setDataset(datasetId: string, datasetData: any): Promise<void> {
    await RedisService.setObject(CacheKeys.dataset(datasetId), datasetData, CacheTTL.DATASET);
  }

  static async getDataset(datasetId: string): Promise<any> {
    return await RedisService.getObject(CacheKeys.dataset(datasetId));
  }

  static async setDatasetSchema(datasetId: string, schema: any): Promise<void> {
    await RedisService.setObject(CacheKeys.datasetSchema(datasetId), schema, CacheTTL.DATASET_SCHEMA);
  }

  static async getDatasetSchema(datasetId: string): Promise<any> {
    return await RedisService.getObject(CacheKeys.datasetSchema(datasetId));
  }

  static async setDatasetData(datasetId: string, data: any[]): Promise<void> {
    // 对于大数据集，考虑分批存储或压缩
    await RedisService.setObject(CacheKeys.datasetData(datasetId), data, CacheTTL.DATASET_DATA);
  }

  static async getDatasetData(datasetId: string): Promise<any[]> {
    return await RedisService.getObject(CacheKeys.datasetData(datasetId));
  }

  // 用户数据集管理
  static async addUserDataset(userId: string, datasetId: string): Promise<void> {
    const key = CacheKeys.userDatasets(userId);
    await RedisService.sadd(key, datasetId);
    await RedisService.expire(key, CacheTTL.USER_DATASETS);
  }

  static async removeUserDataset(userId: string, datasetId: string): Promise<void> {
    const key = CacheKeys.userDatasets(userId);
    await RedisService.srem(key, datasetId);
  }

  static async getUserDatasets(userId: string): Promise<string[]> {
    const key = CacheKeys.userDatasets(userId);
    return await RedisService.smembers(key);
  }

  // 分析结果缓存
  static async setAnalysisResult(datasetId: string, queryHash: string, result: any): Promise<void> {
    const key = CacheKeys.analysisResult(datasetId, queryHash);
    await RedisService.setObject(key, result, CacheTTL.ANALYSIS_RESULT);
  }

  static async getAnalysisResult(datasetId: string, queryHash: string): Promise<any> {
    const key = CacheKeys.analysisResult(datasetId, queryHash);
    return await RedisService.getObject(key);
  }

  // 限流管理
  static async incrementRateLimit(userId: string, endpoint: string): Promise<number> {
    const key = CacheKeys.rateLimit(userId, endpoint);
    const count = await RedisService.incr(key);
    await RedisService.expire(key, CacheTTL.RATE_LIMIT);
    return count;
  }

  // 统计数据
  static async incrementStat(type: string, value: number = 1): Promise<number> {
    const key = CacheKeys.stats(type);
    const count = await RedisService.incrby(key, value);
    await RedisService.expire(key, CacheTTL.SYSTEM_CONFIG);
    return count;
  }

  // 系统配置
  static async setSystemConfig(config: any): Promise<void> {
    await RedisService.setObject(CacheKeys.systemConfig(), config, CacheTTL.SYSTEM_CONFIG);
  }

  static async getSystemConfig(): Promise<any> {
    return await RedisService.getObject(CacheKeys.systemConfig());
  }

  // 健康检查
  static async healthCheck(): Promise<{ status: string; latency: number }> {
    const startTime = Date.now();
    try {
      await RedisService.set('health:check', 'ok', 10);
      await RedisService.get('health:check');
      await RedisService.del('health:check');

      return {
        status: 'healthy',
        latency: Date.now() - startTime
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        latency: -1
      };
    }
  }
}