# 🐳 Docker 部署文件总结

本文档总结了为 Emby 管理系统创建的所有 Docker 部署相关文件。

---

## 📁 文件清单

### 1. Docker 配置文件

| 文件名 | 说明 | 用途 |
|--------|------|------|
| `Dockerfile` | Docker 镜像构建文件 | 定义如何构建应用镜像（多阶段构建） |
| `docker-compose.yml` | Docker Compose 配置（完整版） | 包含应用、MySQL、Redis 的完整部署 |
| `docker-compose.prod.yml` | Docker Compose 配置（生产版） | 仅包含应用，使用外部数据库 |
| `.dockerignore` | Docker 构建忽略文件 | 指定构建时忽略的文件和目录 |

### 2. 环境变量配置

| 文件名 | 说明 | 用途 |
|--------|------|------|
| `.env.docker.example` | 环境变量模板（完整版） | 使用内置数据库的配置模板 |
| `.env.prod.example` | 环境变量模板（生产版） | 使用外部数据库的配置模板 |

### 3. 构建脚本

| 文件名 | 说明 | 用途 |
|--------|------|------|
| `docker/build-and-push.sh` | Linux/macOS 构建脚本 | 自动化构建和推送镜像 |
| `docker/build-and-push.ps1` | Windows PowerShell 构建脚本 | Windows 环境下构建和推送镜像 |

### 4. 文档

| 文件名 | 说明 | 用途 |
|--------|------|------|
| `DEPLOYMENT.md` | 完整部署文档 | 详细的部署指南（Docker + 本地） |
| `QUICK_START.md` | 快速开始指南 | 5 分钟快速部署指南 |
| `DEPLOYMENT_CHECKLIST.md` | 部署检查清单 | 部署前后的检查项清单 |
| `docker/README.md` | Docker 专用文档 | Docker 镜像构建和使用指南 |
| `DOCKER_DEPLOYMENT_SUMMARY.md` | 本文档 | 部署文件总结 |

### 5. 代码修改

| 文件名 | 修改内容 | 说明 |
|--------|----------|------|
| `src/app.module.ts` | 更新静态文件服务配置 | 支持多个前端应用（用户门户 + 管理后台） |

---

## 🚀 快速部署指南

### 方式一：使用完整 Docker Compose（推荐新手）

适用于：开发、测试、小型部署

```bash
# 1. 配置环境变量
cp .env.docker.example .env
nano .env  # 修改必要配置

# 2. 启动所有服务（应用 + MySQL + Redis）
docker-compose up -d

# 3. 查看状态
docker-compose ps
docker-compose logs -f app
```

**特点：**
- ✅ 一键启动所有服务
- ✅ 包含 MySQL 和 Redis
- ✅ 适合快速测试
- ⚠️ 数据库在容器中，需要注意数据持久化

### 方式二：使用生产 Docker Compose（推荐生产）

适用于：生产环境、已有数据库

```bash
# 1. 配置环境变量（使用外部数据库）
cp .env.prod.example .env
nano .env  # 配置外部数据库信息

# 2. 启动应用（仅应用，不包含数据库）
docker-compose -f docker-compose.prod.yml up -d

# 3. 查看状态
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f app
```

**特点：**
- ✅ 使用外部数据库（更安全）
- ✅ 资源占用更少
- ✅ 适合生产环境
- ✅ 数据库独立管理

### 方式三：使用预构建镜像

适用于：收到镜像文件的情况

```bash
# 1. 导入镜像
docker load -i emby-management-system.tar

# 2. 配置环境变量
cp .env.prod.example .env
nano .env

# 3. 启动服务
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🔧 配置说明

### 必须修改的配置项

在 `.env` 文件中，以下配置项**必须**修改：

```bash
# 1. 数据库配置（如使用外部数据库）
DB_HOST=your-mysql-host
DB_PASSWORD=your-secure-password

# 2. JWT 密钥（⚠️ 生产环境必须修改！）
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)

# 3. 默认管理员密码（建议修改）
DEFAULT_ADMIN_PASSWORD=your-secure-password
```

### 可选配置项

```bash
# 应用端口（如 3000 被占用）
APP_PORT=3001

# Redis（如需要缓存）
REDIS_ENABLED=true
REDIS_HOST=your-redis-host
REDIS_PASSWORD=your-redis-password

# Emby 服务器（如需要集成）
EMBY_SERVER_1_URL=http://your-emby-server:8096
EMBY_SERVER_1_API_KEY=your-api-key
```

---

## 📊 镜像信息

### 镜像结构

```
emby-management-system:latest
├── 基础镜像: node:18-alpine
├── 大小: ~500-800MB
├── 架构: 多阶段构建
│   ├── 阶段 1: 构建后端
│   ├── 阶段 2: 构建用户门户
│   ├── 阶段 3: 构建管理后台
│   └── 阶段 4: 生产运行环境
└── 包含内容:
    ├── 后端 API (NestJS)
    ├── 用户门户 (Vue 3)
    └── 管理后台 (Vue 3)
```

### 暴露端口

- **3000**: 应用主端口（API + 前端）

### 访问路径

- **用户门户**: `http://your-domain/`
- **管理后台**: `http://your-domain/admin`
- **API 接口**: `http://your-domain/api/v1`
- **API 文档**: `http://your-domain/api/docs`
- **健康检查**: `http://your-domain/api/v1/health`

---

## 🔍 验证部署

### 1. 检查服务状态

```bash
# 查看容器状态
docker-compose ps

# 预期输出：所有服务状态为 Up (healthy)
```

### 2. 测试健康检查

```bash
curl http://localhost:3000/api/v1/health

# 预期输出：
# {
#   "status": "ok",
#   "info": {
#     "database": {
#       "status": "up"
#     }
#   }
# }
```

### 3. 测试登录

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@emby.local",
    "password": "admin123456"
  }'

# 预期输出：包含 access_token 的 JSON
```

### 4. 访问前端

- 浏览器访问: `http://localhost:3000`
- 应该看到用户门户首页

---

## 🛠️ 常用命令

### 查看日志

```bash
# 查看应用日志
docker-compose logs -f app

# 查看数据库日志
docker-compose logs -f mysql

# 查看所有日志
docker-compose logs -f
```

### 重启服务

```bash
# 重启应用
docker-compose restart app

# 重启所有服务
docker-compose restart
```

### 停止服务

```bash
# 停止所有服务
docker-compose stop

# 停止并删除容器
docker-compose down

# 停止并删除容器和数据卷（⚠️ 会删除数据）
docker-compose down -v
```

### 更新应用

```bash
# 拉取最新代码
git pull

# 重新构建镜像
docker-compose build

# 重启服务
docker-compose up -d
```

---

## 🔒 安全建议

### 生产环境必做：

1. **修改所有默认密码**
   - 管理员密码
   - 数据库密码
   - Redis 密码

2. **生成随机 JWT 密钥**
   ```bash
   openssl rand -hex 32
   ```

3. **配置 HTTPS**
   - 使用 Let's Encrypt 或其他 SSL 证书
   - 配置反向代理强制 HTTPS

4. **配置防火墙**
   ```bash
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

5. **定期备份数据**
   - 数据库
   - 上传文件

---

## 📞 获取帮助

### 文档资源

- **完整部署文档**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **快速开始**: [QUICK_START.md](./QUICK_START.md)
- **部署检查清单**: [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)
- **Docker 指南**: [docker/README.md](./docker/README.md)

### 常见问题

1. **端口被占用**
   - 修改 `.env` 中的 `APP_PORT`

2. **数据库连接失败**
   - 检查数据库配置
   - 检查数据库是否运行
   - 检查防火墙规则

3. **容器无法启动**
   - 查看日志: `docker-compose logs app`
   - 检查环境变量配置
   - 检查磁盘空间

### 技术支持

- GitHub Issues: [项目 Issues 页面]
- 邮箱: support@example.com

---

## 📝 部署流程总结

```
1. 准备环境
   ├── 安装 Docker 和 Docker Compose
   ├── 准备数据库（如使用外部数据库）
   └── 准备域名和 SSL 证书（如需要）

2. 配置文件
   ├── 复制环境变量模板: cp .env.docker.example .env
   ├── 修改数据库配置
   ├── 生成 JWT 密钥
   └── 修改其他必要配置

3. 启动服务
   ├── 构建镜像（如需要）: docker-compose build
   ├── 启动服务: docker-compose up -d
   └── 查看状态: docker-compose ps

4. 配置反向代理
   ├── 配置 Nginx/Caddy/Traefik
   ├── 配置 SSL 证书
   └── 测试访问

5. 验证部署
   ├── 测试健康检查
   ├── 测试登录
   ├── 测试前端访问
   └── 检查日志

6. 安全加固
   ├── 修改默认密码
   ├── 配置防火墙
   ├── 配置备份
   └── 配置监控

7. 完成部署 🎉
```

---

**祝您部署顺利！如有问题，请参考相关文档或联系技术支持。**

