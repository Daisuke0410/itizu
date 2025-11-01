const express = require('express');
const { createBullBoard } = require('@bull-board/api');
const { BullAdapter } = require('@bull-board/api/bullAdapter');
const { ExpressAdapter } = require('@bull-board/express');
const Queue = require('bull');

const app = express();
const serverAdapter = new ExpressAdapter();

// Redis接続URL（環境変数から取得）
const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';

console.log('🚀 Bull Board starting...');
console.log('📡 Connecting to Redis:', redisUrl);

// キューの定義（Laravel Horizonのようにジョブを監視）
const queues = [
  new Queue('email', redisUrl),
  new Queue('jobs', redisUrl),
  new Queue('notifications', redisUrl),
  new Queue('exports', redisUrl),
  new Queue('imports', redisUrl)
];

// Bull Boardの設定
createBullBoard({
  queues: queues.map(queue => new BullAdapter(queue)),
  serverAdapter
});

// ルートパスに Bull Board を配置
serverAdapter.setBasePath('/');
app.use('/', serverAdapter.getRouter());

// ヘルスチェックエンドポイント
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'bull-board' });
});

// サーバー起動
const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`✅ Bull Board (like Laravel Horizon) running on port ${PORT}`);
  console.log(`🔗 Access at: http://localhost:${PORT}`);
  console.log('📊 Monitoring queues:', queues.map(q => q.name).join(', '));
});

// エラーハンドリング
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});