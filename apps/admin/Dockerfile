# React 18+ 管理画面
FROM node:20-alpine

WORKDIR /app

# パッケージファイルをコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm install

# ソースコードをコピー
COPY . .

# ポートを公開
EXPOSE 3002

# 開発サーバーを起動 (Viteの場合)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3002"]