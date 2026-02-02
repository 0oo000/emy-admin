# Docker 部署指南

本项目提供了多种 Docker 部署方式，可根据不同场景选择合适的配置。

## 📋 部署方式对比

| 配置文件 | 架构 | 适用场景 | 容器数量 |
|---------|------|---------|---------|
| `docker-compose.yml` | 单体架构 | 开发/测试环境 | 3个 (app + mysql + redis) |
| `docker-compose.prod.yml` | 单体架构 | 生产环境（外部数据库） | 1个 (app) |
| `docker-compose.full.yml` | 微服务架构 | 生产环境（完整部署） | 6个 (backend + portal + admin + nginx + mysql + redis) |

---

## 🚀 方式一：单体架构部署（开发/测试）

**特点：** 后端 + 前端静态文件打包在一起，简单快速

### 1. 启动所有服务

```bash
docker-compose up -d
```

### 2. 访问应用

- **用户门户**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin
- **API 文档**: http://localhost:3000/api/v1/docs

### 3. 停止服务

```bash
docker-compose down
```

---

## 🏢 方式二：生产环境部署（外部数据库）

**特点：** 仅部署应用容器，使用外部数据库

### 1. 配置环境变量

创建 `.env` 文件：

```env
# 数据库配置（外部数据库）
DB_HOST=your-db-host
DB_PORT=3306
DB_NAME=your-db-name
DB_USER=your-db-user
DB_PASSWORD=your-db-password

# JWT 密钥（必须修改）
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# Redis 配置（可选）
REDIS_ENABLED=true
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
```

### 2. 启动应用

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🎯 方式三：微服务架构部署（完整前后端分离）

**特点：** 前后端完全分离，使用 Nginx 反向代理，适合大型生产环境

### 架构说明

```
┌─────────────────────────────────────────────┐
│              Nginx (Port 80)                │
│         反向代理 + 负载均衡                   │
└─────────────────────────────────────────────┘
         │              │              │
         ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Backend    │ │   Portal     │ │    Admin     │
│  (Port 3000) │ │  (Port 5173) │ │  (Port 5174) │
│   NestJS     │ │    Vue 3     │ │    Vue 3     │
└──────────────┘ └──────────────┘ └──────────────┘
         │                              
         ▼                              
┌──────────────┐ ┌──────────────┐
│    MySQL     │ │    Redis     │
│  (Port 3306) │ │  (Port 6379) │
└──────────────┘ └──────────────┘
```

### 1. 启动所有服务

```bash
docker-compose -f docker-compose.full.yml up -d
```

### 2. 访问应用

**通过 Nginx 访问（推荐）：**
- **用户门户**: http://localhost/
- **管理后台**: http://localhost/admin
- **API**: http://localhost/api/v1/

**直接访问各服务：**
- **后端 API**: http://localhost:3000/api/v1/
- **用户门户**: http://localhost:5173
- **管理后台**: http://localhost:5174
- **MySQL**: localhost:3306
- **Redis**: localhost:6379

### 3. 查看服务状态

```bash
docker-compose -f docker-compose.full.yml ps
```

### 4. 查看日志

```bash
# 查看所有服务日志
docker-compose -f docker-compose.full.yml logs -f

# 查看特定服务日志
docker-compose -f docker-compose.full.yml logs -f backend
docker-compose -f docker-compose.full.yml logs -f portal
docker-compose -f docker-compose.full.yml logs -f admin
docker-compose -f docker-compose.full.yml logs -f nginx
```

### 5. 停止服务

```bash
docker-compose -f docker-compose.full.yml down
```

### 6. 完全清理（包括数据卷）

```bash
docker-compose -f docker-compose.full.yml down -v
```

---

## 🔧 环境变量配置

创建 `.env` 文件配置环境变量：

```env
# ================================
# 数据库配置
# ================================
DB_HOST=mysql
DB_PORT=3306
DB_INTERNAL_PORT=3306
DB_NAME=emby_management
DB_USER=emby_user
DB_PASSWORD=emby_password
DB_ROOT_PASSWORD=root123456

# ================================
# Redis 配置
# ================================
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_INTERNAL_PORT=6379
REDIS_PASSWORD=redis123456
REDIS_ENABLED=false

# ================================
# JWT 配置（生产环境必须修改）
# ================================
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=30d

# ================================
# 应用配置
# ================================
APP_PORT=3000
DEFAULT_ADMIN_EMAIL=admin@emby.local
DEFAULT_ADMIN_PASSWORD=admin123456

# ================================
# Emby 服务器配置（可选）
# ================================
EMBY_SERVER_1_URL=
EMBY_SERVER_1_API_KEY=
EMBY_SERVER_2_URL=
EMBY_SERVER_2_API_KEY=

# ================================
# Telegram Bot 配置（可选）
# ================================
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_URL=
```

---

## 📦 容器说明

### 1. Backend (后端)
- **镜像**: `ww-backend:latest`
- **端口**: 3000
- **技术栈**: NestJS + TypeScript
- **功能**: RESTful API 服务

### 2. Portal (用户门户)
- **镜像**: `ww-portal:latest`
- **端口**: 5173 (容器内 80)
- **技术栈**: Vue 3 + Vite + Element Plus
- **功能**: 用户前端界面

### 3. Admin (管理后台)
- **镜像**: `ww-admin:latest`
- **端口**: 5174 (容器内 80)
- **技术栈**: Vue 3 + Vite + Element Plus
- **功能**: 管理员后台界面

### 4. Nginx (反向代理)
- **镜像**: `nginx:alpine`
- **端口**: 80, 443
- **功能**: 反向代理、负载均衡、静态资源服务

### 5. MySQL (数据库)
- **镜像**: `mysql:8.0`
- **端口**: 3306
- **数据卷**: `mysql_data`

### 6. Redis (缓存)
- **镜像**: `redis:7-alpine`
- **端口**: 6379
- **数据卷**: `redis_data`

---

## 🛠️ 常用命令

### 构建镜像

```bash
# 构建所有镜像
docker-compose -f docker-compose.full.yml build

# 构建特定服务
docker-compose -f docker-compose.full.yml build backend
docker-compose -f docker-compose.full.yml build portal
docker-compose -f docker-compose.full.yml build admin
```

### 重启服务

```bash
# 重启所有服务
docker-compose -f docker-compose.full.yml restart

# 重启特定服务
docker-compose -f docker-compose.full.yml restart backend
```

### 进入容器

```bash
# 进入后端容器
docker exec -it ww-backend sh

# 进入数据库容器
docker exec -it ww-mysql bash

# 进入 Nginx 容器
docker exec -it ww-nginx sh
```

### 数据库操作

```bash
# 连接到 MySQL
docker exec -it ww-mysql mysql -u emby_user -p

# 导出数据库
docker exec ww-mysql mysqldump -u emby_user -p emby_management > backup.sql

# 导入数据库
docker exec -i ww-mysql mysql -u emby_user -p emby_management < backup.sql
```

---

## 🔒 安全建议

1. **修改默认密码**: 生产环境必须修改所有默认密码
2. **使用 HTTPS**: 配置 SSL 证书启用 HTTPS
3. **限制端口暴露**: 生产环境只暴露 Nginx 的 80/443 端口
4. **定期备份**: 定期备份数据库和上传文件
5. **更新镜像**: 定期更新基础镜像修复安全漏洞

---

## 📝 故障排查

### 1. 容器无法启动

```bash
# 查看容器日志
docker-compose -f docker-compose.full.yml logs backend

# 查看容器状态
docker-compose -f docker-compose.full.yml ps
```

### 2. 数据库连接失败

- 检查 `.env` 文件中的数据库配置
- 确认 MySQL 容器已启动并健康
- 检查网络连接

### 3. 前端无法访问后端 API

- 检查 Nginx 配置是否正确
- 确认后端容器已启动
- 检查防火墙设置

---

## 📞 技术支持

如有问题，请查看：
- 项目文档: `README.md`
- API 文档: http://localhost:3000/api/v1/docs
- 日志文件: `./logs/`

