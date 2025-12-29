/**
 * Redis 连接测试脚本
 * 用于诊断 Redis 连接问题
 */

const Redis = require('ioredis');

// 从 .env.local 读取配置
require('dotenv').config({ path: '.env.local' });

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
  keyPrefix: 'dataqa:',
};

console.log('🔍 Redis 配置信息:');
console.log('Host:', redisConfig.host);
console.log('Port:', redisConfig.port);
console.log('Password:', redisConfig.password ? '***已设置***' : '未设置');
console.log('DB:', redisConfig.db);
console.log('Key Prefix:', redisConfig.keyPrefix);
console.log('');

async function testRedisConnection() {
  const redis = new Redis(redisConfig);

  try {
    console.log('📡 正在测试 Redis 连接...');

    // 测试连接
    const pong = await redis.ping();
    console.log('✅ Redis PING 响应:', pong);

    // 测试写入
    const testKey = `${redisConfig.keyPrefix}test:connection`;
    await redis.set(testKey, 'test-value', 'EX', 10);
    console.log('✅ Redis 写入测试成功');

    // 测试读取
    const value = await redis.get(testKey);
    console.log('✅ Redis 读取测试成功:', value);

    // 测试删除
    await redis.del(testKey);
    console.log('✅ Redis 删除测试成功');

    // 测试会话创建
    const sessionKey = `${redisConfig.keyPrefix}session:test-session-${Date.now()}`;
    const testSession = {
      id: 'test-session',
      fileName: 'test.csv',
      dataSchema: { columns: [], dataSample: [] },
      createdAt: Date.now(),
    };
    await redis.set(sessionKey, JSON.stringify(testSession), 'EX', 10);
    console.log('✅ Redis 会话写入测试成功');

    const sessionData = await redis.get(sessionKey);
    const parsedSession = JSON.parse(sessionData);
    console.log('✅ Redis 会话读取测试成功:', parsedSession.fileName);

    // 清理测试数据
    await redis.del(sessionKey);

    console.log('');
    console.log('🎉 所有测试通过！Redis 连接正常！');
    console.log('');
    console.log('💡 提示：如果仍然出现"会话不存在"错误，请检查：');
    console.log('   1. 浏览器控制台的网络请求是否成功');
    console.log('   2. Next.js 开发服务器的控制台日志');
    console.log('   3. Redis 是否有足够的内存和磁盘空间');

  } catch (error) {
    console.error('');
    console.error('❌ Redis 连接测试失败！');
    console.error('');
    console.error('错误信息:', error.message);
    console.error('');
    console.error('💡 解决方案：');
    console.error('');

    if (error.code === 'ECONNREFUSED') {
      console.error('1. Redis 服务未启动');
      console.error('   解决方法：');
      console.error('   - Windows: 启动 Redis 服务（通过服务管理器或命令行）');
      console.error('   - 命令行启动: redis-server');
      console.error('');
      console.error('2. Redis 端口配置错误');
      console.error('   检查 .env.local 文件中的 REDIS_PORT 是否正确');
      console.error('   默认端口为 6379');
    } else if (error.code === 'NOAUTH') {
      console.error('1. Redis 需要密码认证');
      console.error('   解决方法：');
      console.error('   - 在 .env.local 文件中设置 REDIS_PASSWORD');
      console.error('   - 或启动 Redis 时不需要密码（--requirepass ""）');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('1. Redis 连接超时');
      console.error('   可能原因：');
      console.error('   - Redis 主机地址错误（检查 REDIS_HOST）');
      console.error('   - 网络连接问题');
      console.error('   - 防火墙阻止了连接');
    } else {
      console.error('其他错误:', error.code, error.message);
    }

    console.error('');
    console.error('📝 Redis 安装和启动指南：');
    console.error('   Windows: 下载 Redis for Windows 或使用 WSL');
    console.error('   macOS: brew install redis && brew services start redis');
    console.error('   Linux: sudo apt-get install redis-server && sudo systemctl start redis');
  } finally {
    await redis.quit();
  }
}

testRedisConnection();
