#!/usr/bin/env node

/**
 * データベースマイグレーションスクリプト
 *
 * このスクリプトは、データベースのスキーマを最新の状態に更新します。
 * 実際の実装では、Knex.js や Sequelize などのマイグレーションツールを使用することを推奨します。
 */

console.log('📦 データベースマイグレーションを開始...');

const { Client } = require('pg');

// PostgreSQL接続設定
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@postgres:5432/myapp';

async function runMigrations() {
  const client = new Client({
    connectionString: connectionString
  });

  try {
    await client.connect();
    console.log('✅ データベースに接続しました');

    // テーブルが存在しない場合は作成
    const createTables = [
      // Users テーブル
      `CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Sessions テーブル
      `CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        token TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Products テーブル（サンプル）
      `CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2),
        stock INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

      // Orders テーブル（サンプル）
      `CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        total_amount DECIMAL(10, 2),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    // 各テーブルを作成
    for (const query of createTables) {
      await client.query(query);
    }

    console.log('✅ すべてのテーブルが作成されました');

    // インデックスの作成
    const createIndexes = [
      'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
      'CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token)',
      'CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)'
    ];

    for (const query of createIndexes) {
      await client.query(query);
    }

    console.log('✅ インデックスが作成されました');

  } catch (error) {
    console.error('❌ マイグレーションエラー:', error);
    process.exit(1);
  } finally {
    await client.end();
    console.log('✅ マイグレーションが完了しました');
  }
}

// マイグレーション実行
runMigrations();