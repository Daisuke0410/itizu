# 🔄 リポジトリ構成変更履歴

## 2024年11月1日 - モノレポ構成への移行

### 📁 ディレクトリ構造変更

#### 変更前:
```
itizu/
├── web/
├── admin/
├── mobile/
│   └── mobile/  # 冗長な入れ子
└── backend/
```

#### 変更後:
```
itizu/
├── apps/        # モノレポ構成
│   ├── web/     # Next.js
│   ├── admin/   # Vite+React (Next.js移行予定)
│   └── mobile/  # Flutter (iOS/Android専用)
└── backend/     # Node.js API
```

### 🛠 Docker設定の更新

#### docker-compose.yml
- ✅ パス更新: `./web` → `./apps/web`
- ✅ パス更新: `./admin` → `./apps/admin`
- ✅ Flutter Web セクション削除（iOS/Android専用に変更）

### 📄 新規作成ファイル

1. **healthcheck.sh**
   - 全サービスのヘルスチェックスクリプト
   - Docker コンテナ状態確認
   - ポート確認
   - データベース接続確認
   - 実行権限付与済み

2. **setup.md**
   - 詳細な環境構築ガイド
   - トラブルシューティング手順
   - Flutter開発手順

3. **CHANGES.md** (本ファイル)
   - 変更履歴の記録

### ⚙️ Makefile 更新

#### 新規コマンド:
```bash
make init        # 初回環境セットアップ
make health      # ヘルスチェック実行
make check       # health のエイリアス

# Flutter コマンド（ホストマシン実行）
make flutter-run-ios      # iOS シミュレータ
make flutter-run-android  # Android エミュレータ
make flutter-clean        # クリーンビルド
make flutter-test         # テスト実行
```

### 📝 ドキュメント更新

#### README.md
- ✅ アーキテクチャ図追加
- ✅ 技術スタック表追加
- ✅ プロジェクト構造の詳細化
- ✅ Next.js 統一方針の明記
- ✅ 環境構築手順の更新

### 🚀 今後の予定

1. **apps/admin を Next.js へ移行**
   - 現在: Vite + React
   - 移行後: Next.js 14
   - 目的: フロントエンド技術の統一

2. **共通パッケージの作成**
   ```
   apps/packages/
   ├── ui/      # 共通UIコンポーネント
   ├── utils/   # 共通ユーティリティ
   └── types/   # 共通型定義
   ```

3. **Turborepo 導入検討**
   - モノレポ管理の効率化
   - ビルドキャッシュの最適化

### ✅ 動作確認チェックリスト

- [ ] `make init` で環境構築が成功する
- [ ] `make health` ですべてグリーン
- [ ] http://localhost:3000 でWeb表示
- [ ] http://localhost:3002 でAdmin表示
- [ ] http://localhost:3001/health でAPI応答
- [ ] `cd apps/mobile && flutter run` でモバイルアプリ起動

### 📌 注意事項

1. **Flutter Web は無効化済み**
   - `flutter config --no-enable-web` 実行済み
   - Web開発は Next.js/React で統一

2. **パス変更による影響**
   - CI/CD パイプラインの更新が必要
   - デプロイスクリプトの修正が必要

3. **開発環境**
   - Web/Admin: Docker内で開発
   - Mobile: ホストマシンで開発（Docker APIに接続）