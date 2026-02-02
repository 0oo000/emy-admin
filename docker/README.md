# Docker 镜像构建和部署指南

本目录包含 Docker 镜像的构建脚本和相关配置文件。

---

## 📦 构建 Docker 镜像

### 方式一：使用构建脚本（推荐）

#### Linux/macOS:
```bash
# 赋予执行权限
chmod +x docker/build-and-push.sh

# 构建镜像（默认标签为 latest）
./docker/build-and-push.sh

# 构建指定版本的镜像
./docker/build-and-push.sh v1.0.0
```

#### Windows (PowerShell):
```powershell
# 构建镜像（默认标签为 latest）
.\docker\build-and-push.ps1

# 构建指定版本的镜像
.\docker\build-and-push.ps1 -Version v1.0.0
```

### 方式二：手动构建

```bash
# 在项目根目录执行
docker build -t emby-management-system:latest .

# 构建指定版本
docker build -t emby-management-system:v1.0.0 .
```

---

## 💾 导出和导入镜像

### 导出镜像为文件

```bash
# 导出镜像
docker save emby-management-system:latest -o emby-management-system.tar

# 压缩镜像文件（可选）
gzip emby-management-system.tar
# 生成文件: emby-management-system.tar.gz
```

### 导入镜像文件

```bash
# 如果是压缩文件，先解压
gunzip emby-management-system.tar.gz

# 导入镜像
docker load -i emby-management-system.tar

# 验证导入
docker images | grep emby-management-system
```

---

## 🚀 运行镜像

### 使用 docker-compose（推荐）

```bash
# 1. 配置环境变量
cp .env.docker.example .env
nano .env

# 2. 启动服务
docker-compose up -d

# 3. 查看日志
docker-compose logs -f app
```

### 使用 docker run

```bash
# 基本运行
docker run -d \
  --name emby-app \
  -p 3000:3000 \
  --env-file .env \
  emby-management-system:latest

# 使用外部数据库
docker run -d \
  --name emby-app \
  -p 3000:3000 \
  -e DB_HOST=your-mysql-host \
  -e DB_PORT=3306 \
  -e DB_NAME=emby_management \
  -e DB_USER=emby_user \
  -e DB_PASSWORD=your_password \
  -e JWT_SECRET=your-jwt-secret \
  -e JWT_REFRESH_SECRET=your-refresh-secret \
  -v $(pwd)/logs:/app/logs \
  -v $(pwd)/uploads:/app/uploads \
  emby-management-system:latest
```

---

## 🔧 镜像配置

### 环境变量

镜像支持以下环境变量配置：

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `DB_HOST` | 数据库主机 | `mysql` |
| `DB_PORT` | 数据库端口 | `3306` |
| `DB_NAME` | 数据库名称 | `emby_management` |
| `DB_USER` | 数据库用户 | `emby_user` |
| `DB_PASSWORD` | 数据库密码 | - |
| `REDIS_ENABLED` | 是否启用 Redis | `false` |
| `REDIS_HOST` | Redis 主机 | `redis` |
| `REDIS_PORT` | Redis 端口 | `6379` |
| `REDIS_PASSWORD` | Redis 密码 | - |
| `JWT_SECRET` | JWT 密钥 | - |
| `JWT_REFRESH_SECRET` | 刷新令牌密钥 | - |
| `PORT` | 应用端口 | `3000` |
| `NODE_ENV` | 运行环境 | `production` |

### 数据卷

建议挂载以下目录：

- `/app/logs` - 应用日志
- `/app/uploads` - 上传文件

### 暴露端口

- `3000` - 应用主端口（API + 前端）

---

## 📊 镜像信息

### 镜像结构

```
/app
├── dist/              # 后端编译产物
├── node_modules/      # 生产依赖
├── public/            # 前端静态文件
│   ├── portal/        # 用户门户
│   └── admin/         # 管理后台
├── logs/              # 日志目录（挂载点）
├── uploads/           # 上传文件（挂载点）
└── package.json       # 依赖配置
```

### 访问路径

- **用户门户**: `http://your-domain/`
- **管理后台**: `http://your-domain/admin`
- **API 接口**: `http://your-domain/api/v1`
- **API 文档**: `http://your-domain/api/docs`
- **健康检查**: `http://your-domain/api/v1/health`

### 镜像大小优化

镜像使用多阶段构建，包含以下优化：

1. **分离构建和运行环境** - 构建依赖不包含在最终镜像中
2. **使用 Alpine Linux** - 基础镜像体积小
3. **清理 npm 缓存** - 减少镜像大小
4. **只包含生产依赖** - 不包含开发工具

预计镜像大小：约 500-800MB

---

## 🔍 健康检查

镜像内置健康检查：

```bash
# 查看容器健康状态
docker ps

# 手动执行健康检查
docker exec emby-app curl -f http://localhost:3000/api/v1/health
```

健康检查配置：
- 检查间隔：30秒
- 超时时间：10秒
- 启动等待：40秒
- 重试次数：3次

---

## 🐛 故障排查

### 查看日志

```bash
# 查看容器日志
docker logs emby-app

# 实时查看日志
docker logs -f emby-app

# 查看最近 100 行日志
docker logs --tail 100 emby-app
```

### 进入容器

```bash
# 进入容器 shell
docker exec -it emby-app sh

# 查看进程
docker exec emby-app ps aux

# 查看环境变量
docker exec emby-app env
```

### 常见问题

#### 1. 容器启动失败

```bash
# 查看详细日志
docker logs emby-app

# 检查环境变量
docker inspect emby-app | grep -A 20 Env
```

#### 2. 数据库连接失败

```bash
# 检查数据库是否可访问
docker exec emby-app ping -c 3 mysql

# 测试数据库连接
docker exec emby-app nc -zv mysql 3306
```

#### 3. 端口被占用

```bash
# 修改映射端口
docker run -p 3001:3000 ...

# 或在 docker-compose.yml 中修改
ports:
  - "3001:3000"
```

---

## 📤 推送镜像到仓库

### Docker Hub

```bash
# 登录 Docker Hub
docker login

# 打标签
docker tag emby-management-system:latest your-username/emby-management-system:latest

# 推送
docker push your-username/emby-management-system:latest
```

### 私有仓库

```bash
# 设置仓库地址
export DOCKER_REGISTRY=registry.example.com

# 使用构建脚本（会自动打标签）
./docker/build-and-push.sh v1.0.0

# 或手动推送
docker tag emby-management-system:latest registry.example.com/emby-management-system:latest
docker push registry.example.com/emby-management-system:latest
```

---

## 🔄 更新镜像

### 拉取新版本

```bash
# 拉取最新镜像
docker pull your-username/emby-management-system:latest

# 停止旧容器
docker-compose down

# 启动新容器
docker-compose up -d
```

### 本地重新构建

```bash
# 重新构建
docker-compose build

# 重启服务
docker-compose up -d
```

---

## 📋 最佳实践

1. **使用 .env 文件管理环境变量**
   - 不要在命令行中直接暴露敏感信息
   - 使用 `.env` 文件并添加到 `.gitignore`

2. **定期备份数据**
   - 备份数据库
   - 备份上传文件目录

3. **监控容器健康**
   - 使用 `docker ps` 检查容器状态
   - 配置日志收集和监控

4. **使用版本标签**
   - 不要只使用 `latest` 标签
   - 为每个版本打上明确的标签（如 `v1.0.0`）

5. **限制资源使用**
   ```yaml
   # docker-compose.yml
   services:
     app:
       deploy:
         resources:
           limits:
             cpus: '2'
             memory: 2G
           reservations:
             cpus: '1'
             memory: 1G
   ```

---

## 📞 技术支持

如有问题，请参考：

- [完整部署文档](../DEPLOYMENT.md)
- [快速开始指南](../QUICK_START.md)
- [GitHub Issues](https://github.com/your-repo/issues)

