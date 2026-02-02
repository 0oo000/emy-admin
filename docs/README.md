# 📚 Emby 管理系统文档中心

欢迎来到 Emby 管理系统的文档中心！本目录包含了所有部署、配置和使用相关的文档。

---

## 📖 文档导航

### 🚀 快速开始

如果您是第一次部署，建议按以下顺序阅读：

1. **[快速开始指南](./QUICK_START.md)** ⭐ 推荐首先阅读
   - 5 分钟快速部署
   - 三种部署方式（Docker 完整版、生产版、本地部署）
   - 快速验证和测试

2. **[Docker 部署总结](./DOCKER_DEPLOYMENT_SUMMARY.md)**
   - Docker 部署文件清单
   - 快速部署指南
   - 配置说明和验证步骤

### 📋 详细文档

3. **[完整部署文档](./DEPLOYMENT.md)**
   - 系统要求
   - Docker 部署详细步骤
   - 本地部署详细步骤
   - 配置说明
   - 常见问题解答

4. **[部署检查清单](./DEPLOYMENT_CHECKLIST.md)**
   - 部署前检查项
   - 部署后验证
   - 安全加固
   - 监控和维护

5. **[故障排查指南](./TROUBLESHOOTING.md)** ⚠️ 遇到问题必读
   - Docker 构建问题
   - 数据库连接问题
   - 前端页面问题
   - 权限和依赖问题
   - 调试技巧

### 🐳 Docker 专用文档

6. **[Docker 镜像构建指南](../docker/README.md)**
   - 镜像构建方法
   - 导出和导入镜像
   - 镜像配置说明
   - 故障排查

---

## 🎯 根据场景选择文档

### 场景一：我想快速测试系统

**推荐阅读：**
1. [快速开始指南](./QUICK_START.md) - 方式一：使用 Docker

**快速命令：**
```bash
cp .env.docker.example .env
docker-compose up -d
```

---

### 场景二：我要部署到生产环境

**推荐阅读顺序：**
1. [部署检查清单](./DEPLOYMENT_CHECKLIST.md) - 了解需要准备什么
2. [完整部署文档](./DEPLOYMENT.md) - 详细部署步骤
3. [Docker 部署总结](./DOCKER_DEPLOYMENT_SUMMARY.md) - Docker 配置说明

**关键步骤：**
1. 准备外部数据库
2. 配置环境变量（使用 `.env.prod.example`）
3. 生成 JWT 密钥
4. 配置反向代理和 SSL
5. 按照检查清单验证

---

### 场景三：我收到了 Docker 镜像文件

**推荐阅读：**
1. [快速开始指南](./QUICK_START.md) - 方式二：使用预构建镜像
2. [Docker 镜像构建指南](../docker/README.md) - 导入镜像部分

**快速命令：**
```bash
# 导入镜像
docker load -i emby-management-system.tar

# 配置环境变量
cp .env.prod.example .env
nano .env

# 启动服务
docker-compose -f docker-compose.prod.yml up -d
```

---

### 场景四：我想本地开发

**推荐阅读：**
1. [完整部署文档](./DEPLOYMENT.md) - 本地部署部分

**快速命令：**
```bash
# 安装依赖
make install

# 启动开发环境（需要三个终端）
# 终端 1: npm run start:dev
# 终端 2: cd emby-portal && npm run dev
# 终端 3: cd emby-admin && npm run dev
```

---

### 场景五：我要构建和分发镜像

**推荐阅读：**
1. [Docker 镜像构建指南](../docker/README.md)
2. [Docker 部署总结](./DOCKER_DEPLOYMENT_SUMMARY.md)

**快速命令：**
```bash
# Linux/macOS
./docker/build-and-push.sh

# Windows
.\docker\build-and-push.ps1

# 导出镜像
docker save emby-management-system:latest -o emby-management-system.tar
gzip emby-management-system.tar
```

---

## 📁 文档文件说明

| 文件名 | 说明 | 适用场景 |
|--------|------|----------|
| `QUICK_START.md` | 快速开始指南 | 所有用户，首次部署 |
| `DEPLOYMENT.md` | 完整部署文档 | 需要详细步骤的用户 |
| `DEPLOYMENT_CHECKLIST.md` | 部署检查清单 | 生产环境部署 |
| `DOCKER_DEPLOYMENT_SUMMARY.md` | Docker 部署总结 | Docker 部署用户 |
| `TROUBLESHOOTING.md` | 故障排查指南 | 遇到问题时查阅 |
| `../docker/README.md` | Docker 镜像指南 | 构建和管理镜像 |

---

## 🔗 相关文件

### 配置文件

- **`.env.docker.example`** - Docker 完整部署环境变量模板
- **`.env.prod.example`** - 生产环境环境变量模板
- **`docker-compose.yml`** - Docker Compose 完整配置
- **`docker-compose.prod.yml`** - Docker Compose 生产配置
- **`Dockerfile`** - Docker 镜像构建文件

### 脚本文件

- **`docker/build-and-push.sh`** - Linux/macOS 构建脚本
- **`docker/build-and-push.ps1`** - Windows 构建脚本
- **`Makefile`** - 常用命令快捷方式

---

## 🆘 获取帮助

### 常见问题

**Q: 端口 3000 被占用怎么办？**
A: 修改 `.env` 文件中的 `APP_PORT=3001`

**Q: 数据库连接失败？**
A: 检查 `.env` 中的数据库配置，确保数据库正在运行

**Q: 如何修改默认管理员密码？**
A: 首次登录后在管理后台修改，或在 `.env` 中设置 `DEFAULT_ADMIN_PASSWORD`

**Q: 如何配置 HTTPS？**
A: 使用 Nginx/Caddy 等反向代理工具配置 SSL 证书

### 更多帮助

- 查看 [完整部署文档](./DEPLOYMENT.md) 的"常见问题"部分
- 提交 GitHub Issue
- 联系技术支持

---

## 📊 文档版本

- **版本**: 1.0.0
- **更新日期**: 2025-11-04
- **适用系统版本**: Emby 管理系统 v1.0.0+

---

## 🎯 快速链接

- [快速开始](./QUICK_START.md)
- [完整部署](./DEPLOYMENT.md)
- [检查清单](./DEPLOYMENT_CHECKLIST.md)
- [Docker 指南](../docker/README.md)
- [返回项目根目录](../)

---

**祝您使用愉快！如有问题，请参考相关文档或联系技术支持。** 🎉

