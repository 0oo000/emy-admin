# 架构对比说明

## 📊 原配置 vs 新配置对比

### 原配置（docker-compose.yml）- 单体架构

```yaml
services:
  mysql:      # ✅ 数据库
  redis:      # ✅ 缓存
  app:        # ⚠️ 后端 + 前端静态文件（混在一起）
```

**问题：**
- ❌ 前后端没有分离
- ❌ 缺少独立的 Portal 容器
- ❌ 缺少独立的 Admin 容器
- ❌ 缺少 Nginx 反向代理
- ❌ 不符合微服务架构

---

### 新配置（docker-compose.full.yml）- 微服务架构

```yaml
services:
  mysql:      # ✅ 数据库
  redis:      # ✅ 缓存
  backend:    # ✅ 后端 API (NestJS)
  portal:     # ✅ 用户门户前端 (Vue 3)
  admin:      # ✅ 管理后台前端 (Vue 3)
  nginx:      # ✅ Nginx 反向代理
```

**优势：**
- ✅ 前后端完全分离
- ✅ 独立的 Portal 容器（端口 5173）
- ✅ 独立的 Admin 容器（端口 5174）
- ✅ Nginx 反向代理（端口 80）
- ✅ 符合微服务架构
- ✅ 易于扩展和维护

---

## 🏗️ 架构图对比

### 原架构（单体）

```
┌─────────────────────────────────────┐
│         App Container               │
│  ┌──────────────────────────────┐   │
│  │  Backend (NestJS)            │   │
│  │  + Portal Static Files       │   │
│  │  + Admin Static Files        │   │
│  └──────────────────────────────┘   │
│         Port: 3000                  │
└─────────────────────────────────────┘
              │
              ▼
┌──────────────┐ ┌──────────────┐
│    MySQL     │ │    Redis     │
└──────────────┘ └──────────────┘
```

### 新架构（微服务）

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

---

## 📋 容器清单对比

| 容器名称 | 原配置 | 新配置 | 说明 |
|---------|-------|-------|------|
| MySQL | ✅ emby-mysql | ✅ ww-mysql | 数据库 |
| Redis | ✅ emby-redis | ✅ ww-redis | 缓存 |
| Backend | ❌ 混在 app 中 | ✅ ww-backend | 后端 API |
| Portal | ❌ 混在 app 中 | ✅ ww-portal | 用户门户 |
| Admin | ❌ 混在 app 中 | ✅ ww-admin | 管理后台 |
| Nginx | ❌ 缺失 | ✅ ww-nginx | 反向代理 |

---

## 🔄 访问方式对比

### 原配置访问方式

```
用户门户: http://localhost:3000/
管理后台: http://localhost:3000/admin
API:      http://localhost:3000/api/v1/
```

**问题：** 所有服务混在一个端口，难以独立扩展

---

### 新配置访问方式

#### 方式 1: 通过 Nginx 访问（推荐）

```
用户门户: http://localhost/
管理后台: http://localhost/admin
API:      http://localhost/api/v1/
```

#### 方式 2: 直接访问各服务

```
后端 API:  http://localhost:3000/api/v1/
用户门户:  http://localhost:5173
管理后台:  http://localhost:5174
```

**优势：** 
- ✅ 可以独立访问每个服务
- ✅ 可以独立扩展每个服务
- ✅ 可以独立部署每个服务

---

## 🚀 部署命令对比

### 原配置部署

```bash
# 启动
docker-compose up -d

# 停止
docker-compose down
```

### 新配置部署

```bash
# 启动完整微服务架构
docker-compose -f docker-compose.full.yml up -d

# 停止
docker-compose -f docker-compose.full.yml down

# 查看状态
docker-compose -f docker-compose.full.yml ps

# 查看日志
docker-compose -f docker-compose.full.yml logs -f
```

---

## 📦 Dockerfile 对比

### 原配置

只有一个 `Dockerfile`，包含：
- ✅ 后端构建
- ✅ 前端构建（Portal + Admin）
- ⚠️ 所有内容打包在一起

### 新配置

分离的 Dockerfile：
- ✅ `Dockerfile.backend` - 仅后端
- ✅ `emby-portal/Dockerfile` - 仅用户门户
- ✅ `emby-admin/Dockerfile` - 仅管理后台

**优势：**
- ✅ 构建速度更快（只构建修改的部分）
- ✅ 镜像体积更小
- ✅ 更易于维护

---

## 🎯 使用场景建议

### 单体架构（docker-compose.yml）

**适用场景：**
- ✅ 开发环境
- ✅ 测试环境
- ✅ 小型项目
- ✅ 快速原型

**优势：**
- 简单快速
- 易于部署
- 资源占用少

**劣势：**
- 难以扩展
- 前后端耦合
- 不适合生产环境

---

### 微服务架构（docker-compose.full.yml）

**适用场景：**
- ✅ 生产环境
- ✅ 大型项目
- ✅ 需要独立扩展的场景
- ✅ 团队协作开发

**优势：**
- 前后端完全分离
- 易于扩展
- 易于维护
- 符合现代架构标准

**劣势：**
- 配置复杂
- 资源占用多
- 需要更多运维知识

---

## ✅ 结论

**你的项目现在有两种部署方式：**

1. **单体架构** (`docker-compose.yml`)
   - 适合开发/测试
   - 简单快速

2. **微服务架构** (`docker-compose.full.yml`) ⭐ **推荐给你朋友**
   - 适合生产环境
   - 前后端完全分离
   - 包含所有容器（backend + portal + admin + nginx + mysql + redis）

**告诉你朋友：**
- ✅ 项目**没有问题**
- ✅ 现在已经提供了**完整的微服务架构配置**
- ✅ 使用 `docker-compose.full.yml` 即可获得完整的前后端分离部署
- ✅ 所有容器都已配置好（6个容器）

---

## 📞 快速开始

```bash
# 1. 克隆项目
git clone <repository>
cd WW

# 2. 启动完整微服务架构
docker-compose -f docker-compose.full.yml up -d

# 3. 等待所有服务启动（约 1-2 分钟）

# 4. 访问应用
# 用户门户: http://localhost/
# 管理后台: http://localhost/admin
# API 文档: http://localhost/api/v1/docs

# 5. 默认管理员账号
# 邮箱: admin@emby.local
# 密码: admin123456
```

---

## 📚 相关文档

- **部署指南**: `DOCKER_DEPLOYMENT.md`
- **项目文档**: `README.md`
- **API 文档**: http://localhost:3000/api/v1/docs

