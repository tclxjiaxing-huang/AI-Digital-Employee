# Docker Patterns

Docker 和 Docker Compose 模式，用于本地开发、容器安全、网络、卷策略和多服务编排。

## 何时使用

- 设置 Docker Compose 本地开发环境
- 设计多容器架构
- 排查容器网络或卷问题
- 审查 Dockerfile 安全性和大小

## Docker Compose 标准配置

```yaml
services:
  app:
    build:
      context: .
      target: dev
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - DATABASE_URL=postgres://postgres:postgres@db:5432/app_dev
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:
```

## 多阶段 Dockerfile

```dockerfile
# Stage: deps
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage: dev
FROM node:22-alpine AS dev
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
CMD ["npm", "run", "dev"]

# Stage: build
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage: production
FROM node:22-alpine AS production
WORKDIR /app
RUN addgroup -g 1001 -S app && adduser -S appuser -u 1001
USER appuser
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
ENV NODE_ENV=production
EXPOSE 3000
HEALTHCHECK --interval=30s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/server.js"]
```

## 网络隔离

```yaml
services:
  frontend:
    networks:
      - frontend-net

  api:
    networks:
      - frontend-net
      - backend-net

  db:
    networks:
      - backend-net

networks:
  frontend-net:
  backend-net:
```

## 容器安全

```dockerfile
# 1. 使用特定标签
FROM node:22.12-alpine3.20

# 2. 非 root 运行
RUN addgroup -g 1001 -S app && adduser -S app -u 1001
USER app
```

## 密钥管理

```yaml
# GOOD: 使用环境变量
services:
  app:
    env_file:
      - .env
    environment:
      - API_KEY

# GOOD: Docker secrets (Swarm)
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

## .dockerignore

```
node_modules
.git
.env
.env.*
dist
coverage
*.log
tests/
```

## 常用命令

```bash
# 查看日志
docker compose logs -f app

# 进入容器
docker compose exec app sh
docker compose exec db psql -U postgres

# 重建
docker compose up --build

# 清理
docker compose down
docker compose down -v
```
