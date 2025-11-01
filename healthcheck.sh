#!/bin/bash

# カラー定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ヘッダー表示
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}🔍 itizu プロジェクト ヘルスチェック${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 結果を格納する変数
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_SERVICES=()

# チェック関数
check_service() {
    local service_name=$1
    local url=$2
    local expected_code=$3

    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "🔄 $service_name をチェック中... "

    # curl でステータスコードを取得
    status_code=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)

    if [ "$status_code" = "$expected_code" ]; then
        echo -e "${GREEN}✓ OK${NC} (Status: $status_code)"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ FAILED${NC} (Expected: $expected_code, Got: $status_code)"
        FAILED_SERVICES+=("$service_name")
        return 1
    fi
}

# Dockerコンテナのチェック
check_container() {
    local container_name=$1

    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "🔄 Docker Container [$container_name] をチェック中... "

    if docker ps --format '{{.Names}}' | grep -q "^$container_name$"; then
        status=$(docker inspect -f '{{.State.Status}}' "$container_name" 2>/dev/null)
        if [ "$status" = "running" ]; then
            echo -e "${GREEN}✓ Running${NC}"
            PASSED_CHECKS=$((PASSED_CHECKS + 1))
            return 0
        else
            echo -e "${YELLOW}⚠ Status: $status${NC}"
            FAILED_SERVICES+=("Container: $container_name")
            return 1
        fi
    else
        echo -e "${RED}✗ Not Found${NC}"
        FAILED_SERVICES+=("Container: $container_name")
        return 1
    fi
}

# ポートのチェック
check_port() {
    local service_name=$1
    local port=$2

    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "🔄 Port $port ($service_name) をチェック中... "

    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${GREEN}✓ Open${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ Closed${NC}"
        FAILED_SERVICES+=("Port $port: $service_name")
        return 1
    fi
}

# データベース接続チェック
check_database() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "🔄 PostgreSQL データベース接続をチェック中... "

    if docker-compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; then
        echo -e "${GREEN}✓ Connected${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ Connection Failed${NC}"
        FAILED_SERVICES+=("PostgreSQL Database")
        return 1
    fi
}

# Redis接続チェック
check_redis() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "🔄 Redis 接続をチェック中... "

    if docker-compose exec -T redis redis-cli ping | grep -q PONG >/dev/null 2>&1; then
        echo -e "${GREEN}✓ Connected${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ Connection Failed${NC}"
        FAILED_SERVICES+=("Redis")
        return 1
    fi
}

# ============================================================
# メインチェック処理
# ============================================================

echo -e "${YELLOW}1. Docker コンテナ状態${NC}"
echo "------------------------------------------------------------"
check_container "web-app"
check_container "admin-panel"
check_container "api-server"
check_container "postgres-db"
check_container "redis-cache"
check_container "bull-board"
check_container "nginx-proxy"
echo ""

echo -e "${YELLOW}2. サービス ヘルスチェック${NC}"
echo "------------------------------------------------------------"
check_service "API Server" "http://localhost:3001/health" "200"
check_service "Web Application" "http://localhost:3000" "200"
check_service "Admin Panel" "http://localhost:3002" "200"
check_service "Bull Board" "http://localhost:3003" "200"
echo ""

echo -e "${YELLOW}3. ポート確認${NC}"
echo "------------------------------------------------------------"
check_port "Web Application" 3000
check_port "API Server" 3001
check_port "Admin Panel" 3002
check_port "Bull Board" 3003
check_port "PostgreSQL" 5432
check_port "Redis" 6379
check_port "Nginx" 80
echo ""

echo -e "${YELLOW}4. データベース接続${NC}"
echo "------------------------------------------------------------"
check_database
check_redis
echo ""

# ============================================================
# 結果サマリー
# ============================================================

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}📊 チェック結果サマリー${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

SUCCESS_RATE=$((PASSED_CHECKS * 100 / TOTAL_CHECKS))

echo ""
echo "総チェック数: $TOTAL_CHECKS"
echo -e "成功: ${GREEN}$PASSED_CHECKS${NC}"
echo -e "失敗: ${RED}$((TOTAL_CHECKS - PASSED_CHECKS))${NC}"
echo "成功率: $SUCCESS_RATE%"
echo ""

if [ ${#FAILED_SERVICES[@]} -gt 0 ]; then
    echo -e "${RED}⚠️  失敗したサービス:${NC}"
    for service in "${FAILED_SERVICES[@]}"; do
        echo "  - $service"
    done
    echo ""
fi

# 最終判定
if [ $PASSED_CHECKS -eq $TOTAL_CHECKS ]; then
    echo -e "${GREEN}✅ すべてのチェックが成功しました！${NC}"
    echo -e "${GREEN}環境構築は正常に完了しています。${NC}"
    exit 0
else
    echo -e "${RED}❌ 一部のチェックが失敗しました。${NC}"
    echo -e "${YELLOW}上記の失敗項目を確認してください。${NC}"
    echo ""
    echo "トラブルシューティング:"
    echo "  1. docker-compose ps でコンテナ状態を確認"
    echo "  2. docker-compose logs [サービス名] でログを確認"
    echo "  3. docker-compose restart [サービス名] で再起動"
    exit 1
fi