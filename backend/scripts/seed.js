#!/usr/bin/env node

/**
 * データベースシードスクリプト
 *
 * 開発環境用のテストデータを投入します。
 */

console.log('🌱 シードデータの投入を開始...');

const { Client } = require('pg');
const bcrypt = require('bcryptjs');

// PostgreSQL接続設定
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@postgres:5432/myapp';

async function seedDatabase() {
  const client = new Client({
    connectionString: connectionString
  });

  try {
    await client.connect();
    console.log('✅ データベースに接続しました');

    // 既存データをクリア（開発環境のみ）
    if (process.env.NODE_ENV !== 'production') {
      await client.query('TRUNCATE TABLE orders, products, sessions, users RESTART IDENTITY CASCADE');
      console.log('🗑️  既存データをクリアしました');
    }

    // ユーザーデータを挿入
    const hashedPassword = await bcrypt.hash('password123', 10);
    const userInsertQuery = `
      INSERT INTO users (email, password, name, role)
      VALUES
        ('admin@example.com', $1, 'Admin User', 'admin'),
        ('user1@example.com', $1, 'Test User 1', 'user'),
        ('user2@example.com', $1, 'Test User 2', 'user')
      RETURNING id
    `;
    const userResult = await client.query(userInsertQuery, [hashedPassword]);
    console.log('✅ ユーザーデータを作成しました');

    // 商品データを挿入
    const productInsertQuery = `
      INSERT INTO products (name, description, price, stock)
      VALUES
        ('商品A', 'これは商品Aの説明です', 1980.00, 100),
        ('商品B', 'これは商品Bの説明です', 2980.00, 50),
        ('商品C', 'これは商品Cの説明です', 3980.00, 30),
        ('商品D', 'これは商品Dの説明です', 4980.00, 20),
        ('商品E', 'これは商品Eの説明です', 5980.00, 10)
    `;
    await client.query(productInsertQuery);
    console.log('✅ 商品データを作成しました');

    // 注文データを挿入
    const orderInsertQuery = `
      INSERT INTO orders (user_id, total_amount, status)
      VALUES
        ($1, 5940.00, 'completed'),
        ($1, 3980.00, 'processing'),
        ($2, 1980.00, 'pending')
    `;
    await client.query(orderInsertQuery, [userResult.rows[1].id, userResult.rows[2].id]);
    console.log('✅ 注文データを作成しました');

    console.log('');
    console.log('📊 作成されたテストアカウント:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('管理者: admin@example.com / password123');
    console.log('ユーザー1: user1@example.com / password123');
    console.log('ユーザー2: user2@example.com / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ シードエラー:', error);
    process.exit(1);
  } finally {
    await client.end();
    console.log('✅ シードデータの投入が完了しました');
  }
}

// シード実行
seedDatabase();