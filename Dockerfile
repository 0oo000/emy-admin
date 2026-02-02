# ================================
# 多阶段构建 - 后端
# ================================
FROM node:18-alpine AS backend-builder

WORKDIR /app/backend

# 复制后端依赖文件
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# 安装依赖（包括开发依赖，用于构建）
RUN npm ci && \
    npm cache clean --force

# 复制后端源代码
COPY src ./src

# 构建后端
RUN npm run build

# 安装生产依赖
RUN npm ci --only=production && \
    npm cache clean --force

# ================================
# 多阶段构建 - 用户门户前端
# ================================
FROM node:18-alpine AS portal-builder

WORKDIR /app/portal

# 复制用户门户依赖文件
COPY emby-portal/package*.json ./

# 安装依赖
RUN npm ci && \
    npm cache clean --force

# 复制用户门户源代码
COPY emby-portal ./

# 构建用户门户
RUN npm run build

# ================================
# 多阶段构建 - 管理后台前端
# ================================
FROM node:18-alpine AS admin-builder

WORKDIR /app/admin

# 复制管理后台依赖文件
COPY emby-admin/package*.json ./

# 安装依赖
RUN npm ci && \
    npm cache clean --force

# 复制管理后台源代码
COPY emby-admin ./

# 构建管理后台
RUN npm run build

# ================================
# 生产环境镜像
# ================================
FROM node:18-alpine

# 安装必要的系统依赖
RUN apk add --no-cache \
    tzdata \
    curl \
    && cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime \
    && echo "Asia/Shanghai" > /etc/timezone \
    && apk del tzdata

WORKDIR /app

# 复制后端构建产物和依赖
COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/node_modules ./node_modules
COPY --from=backend-builder /app/backend/package*.json ./

# 复制前端构建产物
COPY --from=portal-builder /app/portal/dist ./public/portal
COPY --from=admin-builder /app/admin/dist ./public/admin

# 创建日志目录
RUN mkdir -p /app/logs

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3000/api/v1/health || exit 1

# 设置环境变量
ENV NODE_ENV=production \
    TZ=Asia/Shanghai

# 启动应用
CMD ["node", "dist/main.js"]
