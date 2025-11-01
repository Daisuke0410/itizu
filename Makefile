# Docker環境の管理用Makefile

.PHONY: help build up down restart logs ps clean health check

help:
	@echo "利用可能なコマンド:"
	@echo "  make build    - 全コンテナをビルド"
	@echo "  make up       - 全サービスを起動"
	@echo "  make down     - 全サービスを停止"
	@echo "  make restart  - 全サービスを再起動"
	@echo "  make logs     - ログを表示"
	@echo "  make ps       - コンテナの状態を表示"
	@echo "  make clean    - ボリュームを含めて削除"
	@echo "  make health   - ヘルスチェック実行"
	@echo "  make check    - health のエイリアス"
	@echo ""
	@echo "個別サービス操作:"
	@echo "  make api-logs    - APIサーバーのログ"
	@echo "  make web-logs    - Webサイトのログ"
	@echo "  make admin-logs  - 管理画面のログ"
	@echo "  make db-shell    - PostgreSQLに接続"
	@echo "  make redis-cli   - Redis CLIに接続"
	@echo ""
	@echo "Flutter開発 (ホストマシン):"
	@echo "  make flutter-run-ios     - iOS シミュレータで実行"
	@echo "  make flutter-run-android - Android エミュレータで実行"
	@echo "  make flutter-clean       - Flutter クリーンビルド"

# 全体操作
build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

ps:
	docker-compose ps

clean:
	docker-compose down -v
	docker system prune -f

# 個別サービス操作
api-logs:
	docker-compose logs -f api

web-logs:
	docker-compose logs -f web

admin-logs:
	docker-compose logs -f admin

db-shell:
	docker-compose exec postgres psql -U postgres -d myapp

redis-cli:
	docker-compose exec redis redis-cli

# 開発用コマンド
dev:
	docker-compose up

dev-build:
	docker-compose up --build

# データベース操作
db-migrate:
	docker-compose exec api npm run migrate

db-seed:
	docker-compose exec api npm run seed

# テスト実行
test-api:
	docker-compose exec api npm test

test-web:
	docker-compose exec web npm test

test-admin:
	docker-compose exec admin npm test

# ヘルスチェック
health:
	@./healthcheck.sh

check: health

# Flutter開発コマンド
flutter-run-ios:
	cd apps/mobile && flutter run -d ios

flutter-run-android:
	cd apps/mobile && flutter run -d android

flutter-clean:
	cd apps/mobile && flutter clean && flutter pub get

flutter-test:
	cd apps/mobile && flutter test

# 環境初期化（初回セットアップ用）
init:
	@echo "環境を初期化しています..."
	@cp -n .env.example .env || true
	@docker-compose build
	@docker-compose up -d
	@sleep 5
	@echo "マイグレーションスクリプトがない場合はスキップします..."
	@docker-compose exec api npm run migrate 2>/dev/null || echo "マイグレーションをスキップしました"
	@./healthcheck.sh