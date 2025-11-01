# Bull Board (Queue監視UI) - Laravel Horizon相当
FROM node:20-alpine

WORKDIR /app

# package.jsonとソースコードをコピー
COPY package*.json ./
COPY index.js ./

# 依存関係をインストール
RUN npm install

# ポート公開
EXPOSE 3003

# アプリケーション起動
CMD ["npm", "start"]