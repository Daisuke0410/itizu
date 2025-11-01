# itizu - モノレポ プロジェクト構成

## アーキテクチャ

### **フロントエンド**
#### Web アプリケーション (Next.js 統一)
- `apps/web/` - Next.js 14+ ユーザー向けWebアプリ (SSR/SSG)
- `apps/admin/` - Next.js 14+ 管理画面 (React ベース)

#### モバイルアプリケーション
- `apps/mobile/` - Flutter 3.0+ (iOS/Android ネイティブ専用)

### **バックエンド** (API)
- `backend/` - Node.js + Express.js APIサーバー
  - REST API エンドポイント
  - Socket.io リアルタイム通信
  - Bull + Redis ジョブキュー
  - PostgreSQL データベース

### **通信アーキテクチャ**
```
┌─────────────────────────────────────────┐
│          フロントエンド                    │
├─────────────────────────────────────────┤
│ • Next.js (Web)    ─┐                   │
│ • Next.js (Admin)  ─┼─→ API通信         │
│ • Flutter (Mobile) ─┘                   │
└─────────────────────────────────────────┘
                ↓
┌─────────────────────────────────────────┐
│      バックエンド (Node.js API)           │
├─────────────────────────────────────────┤
│ • Express.js (port: 3001)               │
│ • PostgreSQL / Redis                    │
└─────────────────────────────────────────┘
```

## 技術スタック

| レイヤー | 技術 | 用途 |
|---------|------|------|
| **フロントエンド (Web)** | Next.js 14 + React 18 | SSR/SSG対応のWebアプリ |
| **フロントエンド (Mobile)** | Flutter 3.9+ | iOS/Android ネイティブアプリ |
| **バックエンド** | Node.js + Express | REST API サーバー |
| **データベース** | PostgreSQL | メインDB |
| **キャッシュ/Queue** | Redis | セッション管理、ジョブキュー |
| **リアルタイム** | Socket.io | WebSocket通信 |


## プロジェクト構造

```
.
├── apps/                  # モノレポ - フロントエンドアプリケーション
│   ├── web/              # Next.js ユーザー向けWebアプリ
│   │   ├── app/          # App Router
│   │   ├── components/  # UIコンポーネント
│   │   ├── lib/          # ユーティリティ
│   │   ├── public/       # 静的ファイル
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── admin/            # Next.js 管理画面 (※Vite+Reactから移行予定)
│   │   ├── app/          # App Router
│   │   ├── components/  # 管理画面コンポーネント
│   │   ├── lib/          # 管理機能
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── mobile/           # Flutter ネイティブアプリ (iOS/Android専用)
│       ├── android/      # Android設定
│       ├── ios/          # iOS設定
│       ├── lib/          # Dartコード
│       ├── test/         # テスト
│       └── pubspec.yaml
│
├── backend/              # Node.js APIサーバー
│   ├── src/
│   │   ├── routes/      # APIエンドポイント
│   │   ├── models/      # データモデル
│   │   ├── services/    # ビジネスロジック
│   │   └── utils/       # ユーティリティ
│   ├── Dockerfile
│   └── package.json
│
├── nginx/                # リバースプロキシ設定
│   ├── nginx.conf
│   └── conf.d/
│
├── bull-board/          # Queue監視UI
│   └── Dockerfile
│
├── docker-compose.yml    # Docker Compose設定
├── .env.example         # 環境変数テンプレート
└── Makefile            # 便利コマンド
```

## 注意事項

### 開発環境について

#### Flutter (モバイルアプリ)
- **iOS/Android専用** - Flutter Webは無効化済み
- iOS開発はMacホストマシンが必要
- Androidエミュレータは可能だが重い
- 推奨: ホストマシンでFlutter開発、APIはDockerで動かす

#### Web アプリケーション (Next.js 統一)
- **apps/web/** - ユーザー向け機能 (Next.js 14 + React 18)
- **apps/admin/** - 管理画面 (Next.js 14 + React 18) ※Vite+Reactから移行予定
- 共通コンポーネント、認証、API通信の共有が可能
- Docker環境で開発可能

## 環境構築

### 前提条件
- Docker Desktop がインストール済み
- Docker Compose v2 以上
- Git
- (Flutter開発の場合) Flutter SDK 3.9+
- (Flutter開発の場合) Xcode (iOS) または Android Studio (Android)

### クイックスタート

```bash
# 1. リポジトリのクローン
git clone https://github.com/your-org/itizu.git
cd itizu

# 2. 初回環境セットアップ（環境変数コピー、ビルド、起動、マイグレーション実行）
make init

# 3. 環境の確認
make health  # すべてのチェックが成功すればOK
```

### 環境変数の設定

`.env` ファイルを編集して必要な値を設定:
```bash
cp .env.example .env
# 必須項目:
# - JWT_SECRET: ランダムな文字列を生成
# - DATABASE_URL: PostgreSQL接続文字列
# - REDIS_URL: Redis接続文字列
```

詳細: https://docs.google.com/spreadsheets/d/1ovS-dKzDkVp1t8ju6eXiJy0340Y_50LPg7X8ibiL15c/

### 各サービスのアクセスURL

| サービス | URL | 説明 |
|---------|-----|------|
| Web App | http://localhost:3000 | ユーザー向けWebアプリ |
| Admin Panel | http://localhost:3002 | 管理画面 |
| API Server | http://localhost:3001 | バックエンドAPI |
| Bull Board | http://localhost:3003 | ジョブキュー監視UI（Laravel Horizon相当） |
| PostgreSQL | localhost:5432 | データベース |
| Redis | localhost:6379 | キャッシュ/Queue |

## Flutter モバイルアプリ開発

### iOS開発環境セットアップ

#### 1. 必要なツールのインストール

```bash
# Xcodeのインストール（App Store または）
xcode-select --install

# Flutter SDKのインストール
brew install --cask flutter

# 環境確認
flutter doctor
```

#### 2. アプリの実行

```bash
cd apps/mobile

# 依存関係のインストール
flutter pub get

# iOS シミュレータで実行
flutter run -d ios

# Android エミュレータで実行
flutter run -d android

# 特定のデバイスで実行
flutter run -d "iPhone 17 Pro"
```

#### 3. ホットリロード機能

Flutter実行中に使用可能なコマンド:
- `r` - ホットリロード（コード変更を即座に反映）
- `R` - ホットリスタート（アプリを再起動）
- `h` - ヘルプメニュー
- `q` - アプリを終了

### APIサーバーへの接続設定

`apps/mobile/lib/main.dart` でAPIのURLを設定:

```dart
// iOSシミュレータからlocalhostにアクセス
final apiUrl = 'http://localhost:3001';

// 実機でテストする場合はMacのIPアドレスを使用
// final apiUrl = 'http://192.168.1.10:3001';
```

## 開発用コマンド一覧

### Docker管理
```bash
make up        # 全サービスを起動
make down      # 全サービスを停止
make restart   # 全サービスを再起動
make logs      # ログを表示
make health    # ヘルスチェック実行
```

### Flutter開発
```bash
make flutter-run-ios      # iOS シミュレータで実行
make flutter-run-android  # Android エミュレータで実行
make flutter-clean        # クリーンビルド
make flutter-test         # テスト実行
```

### データベース操作
```bash
make db-shell    # PostgreSQLに接続
make db-migrate  # マイグレーション実行
make db-seed     # シードデータ投入
make redis-cli   # Redis CLIに接続
```

## トラブルシューティング

### ポート競合エラー
```bash
# 使用中のポートを確認
lsof -i :3000

# プロセスを終了
kill -9 [PID]
```

### Dockerコンテナのリセット
```bash
# コンテナとボリュームを完全に削除
docker-compose down -v

# クリーンな状態で再起動
make init
```

### Flutter関連の問題

#### CocoaPodsエラー
```bash
sudo gem install cocoapods
cd apps/mobile/ios
pod install
```

#### ビルドエラー
```bash
cd apps/mobile
flutter clean
flutter pub get
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
flutter run
```

### ログの確認
```bash
# 全サービスのログ
docker-compose logs -f

# 特定サービスのログ
docker-compose logs -f api
docker-compose logs -f bull-board
```

## 本番デプロイ

1. `.env`を本番用の値に更新
2. 各Dockerfileの本番ビルド設定を有効化
3. `NODE_ENV=production`に設定
4. HTTPSの設定を追加
5. データベースのバックアップ設定