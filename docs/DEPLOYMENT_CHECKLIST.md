# 🚀 部署检查清单

在部署 Emby 管理系统到生产环境之前，请确保完成以下检查项。

---

## 📋 部署前检查

### 1. 环境准备

- [ ] 服务器已安装 Docker (20.10+)
- [ ] 服务器已安装 Docker Compose (2.0+)
- [ ] 服务器有足够的资源（最低 2GB 内存，推荐 4GB+）
- [ ] 服务器有足够的磁盘空间（最低 10GB）
- [ ] 已准备好域名（如需要）
- [ ] 已准备好 SSL 证书（如需要 HTTPS）

### 2. 数据库准备

- [ ] MySQL 数据库已创建
- [ ] 数据库用户已创建并授权
- [ ] 数据库字符集为 `utf8mb4`
- [ ] 数据库排序规则为 `utf8mb4_unicode_ci`
- [ ] 已测试数据库连接

**数据库创建命令：**
```sql
CREATE DATABASE emby_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'emby_user'@'%' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON emby_management.* TO 'emby_user'@'%';
FLUSH PRIVILEGES;
```

### 3. 配置文件准备

- [ ] 已复制 `.env.prod.example` 为 `.env`
- [ ] 已配置数据库连接信息
- [ ] 已生成并配置 JWT 密钥（使用 `openssl rand -hex 32`）
- [ ] 已配置默认管理员账号
- [ ] 已配置应用端口（如有冲突）
- [ ] 已配置 Emby 服务器信息（如需要）
- [ ] 已配置 Telegram Bot（如需要）

### 4. 安全配置

- [ ] JWT_SECRET 已修改为随机字符串（不使用默认值）
- [ ] JWT_REFRESH_SECRET 已修改为随机字符串（不使用默认值）
- [ ] 数据库密码足够强（至少 12 位，包含大小写字母、数字、特殊字符）
- [ ] 默认管理员密码已修改（或计划首次登录后立即修改）
- [ ] Redis 密码已配置（如使用 Redis）
- [ ] 已配置防火墙规则（只开放必要端口）

---

## 🐳 Docker 部署检查

### 1. 镜像准备

**选项 A：使用预构建镜像**
- [ ] 已收到镜像文件（.tar 或 .tar.gz）
- [ ] 已导入镜像：`docker load -i emby-management-system.tar`
- [ ] 已验证镜像：`docker images | grep emby-management-system`

**选项 B：本地构建镜像**
- [ ] 已获取项目源代码
- [ ] 已执行构建脚本：`./docker/build-and-push.sh`
- [ ] 构建成功，无错误

### 2. 部署配置

**使用内置数据库（开发/测试）：**
- [ ] 使用 `docker-compose.yml`
- [ ] 已配置 `.env` 文件
- [ ] 已创建数据初始化脚本目录：`mkdir -p docker/mysql/init`

**使用外部数据库（生产环境）：**
- [ ] 使用 `docker-compose.prod.yml`
- [ ] 已配置 `.env` 文件（使用外部数据库信息）
- [ ] 已测试数据库连接

### 3. 启动服务

- [ ] 已创建日志目录：`mkdir -p logs`
- [ ] 已创建上传目录：`mkdir -p uploads`
- [ ] 已启动服务：`docker-compose up -d` 或 `docker-compose -f docker-compose.prod.yml up -d`
- [ ] 服务状态正常：`docker-compose ps`
- [ ] 健康检查通过：`curl http://localhost:3000/api/v1/health`

---

## 🌐 反向代理配置

### 1. Nginx 配置

- [ ] 已安装 Nginx
- [ ] 已配置反向代理到应用端口（3000）
- [ ] 已配置 SSL 证书（如需要 HTTPS）
- [ ] 已配置正确的请求头转发（X-Real-IP, X-Forwarded-For 等）
- [ ] 已测试 Nginx 配置：`nginx -t`
- [ ] 已重载 Nginx：`nginx -s reload`

**最小配置示例：**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. 其他反向代理工具

- [ ] 已配置反向代理（Caddy/Traefik/其他）
- [ ] 已配置 SSL（如需要）
- [ ] 已测试访问

---

## ✅ 部署后验证

### 1. 基础功能测试

- [ ] 可以访问应用：`http://your-domain.com` 或 `http://your-ip:3000`
- [ ] 健康检查正常：`curl http://your-domain.com/api/v1/health`
- [ ] API 文档可访问：`http://your-domain.com/api/docs`
- [ ] 用户门户可访问：`http://your-domain.com/`
- [ ] 管理后台可访问：`http://your-domain.com/admin`

### 2. 登录测试

- [ ] 可以使用默认管理员账号登录
- [ ] 登录后可以访问管理后台
- [ ] Token 认证正常工作

### 3. 数据库测试

- [ ] 数据库连接正常
- [ ] 可以查询用户数据
- [ ] 可以创建新用户
- [ ] 数据持久化正常

### 4. 日志检查

- [ ] 应用日志正常：`docker-compose logs app`
- [ ] 无严重错误（ERROR）
- [ ] 无数据库连接错误
- [ ] 无 Redis 连接错误（如启用 Redis）

---

## 🔒 安全加固

### 1. 应用安全

- [ ] 已修改默认管理员密码
- [ ] 已禁用不必要的功能
- [ ] 已配置 CORS（如需要）
- [ ] 已配置速率限制

### 2. 服务器安全

- [ ] 已配置防火墙（UFW/iptables）
- [ ] 只开放必要端口（80, 443）
- [ ] 已禁用 root SSH 登录
- [ ] 已配置 SSH 密钥认证
- [ ] 已安装安全更新

**防火墙配置示例：**
```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp  # SSH
ufw enable
```

### 3. Docker 安全

- [ ] 容器以非 root 用户运行（如可能）
- [ ] 已限制容器资源使用
- [ ] 已配置容器重启策略
- [ ] 敏感信息使用环境变量，不硬编码

---

## 📊 监控和维护

### 1. 监控配置

- [ ] 已配置容器健康检查
- [ ] 已配置日志收集（如需要）
- [ ] 已配置监控告警（如需要）
- [ ] 已配置磁盘空间监控

### 2. 备份策略

- [ ] 已配置数据库自动备份
- [ ] 已配置上传文件备份
- [ ] 已测试备份恢复流程
- [ ] 已配置备份保留策略

**数据库备份示例：**
```bash
# 手动备份
docker-compose exec mysql mysqldump -u root -p emby_management > backup_$(date +%Y%m%d).sql

# 定时备份（crontab）
0 2 * * * docker-compose exec mysql mysqldump -u root -p emby_management > /backup/emby_$(date +\%Y\%m\%d).sql
```

### 3. 更新计划

- [ ] 已制定更新策略
- [ ] 已测试更新流程
- [ ] 已准备回滚方案

---

## 📝 文档和记录

### 1. 部署文档

- [ ] 已记录服务器信息（IP、域名、端口）
- [ ] 已记录数据库信息（主机、端口、数据库名）
- [ ] 已记录管理员账号信息
- [ ] 已记录重要配置项

### 2. 运维文档

- [ ] 已记录常用命令
- [ ] 已记录故障排查步骤
- [ ] 已记录联系方式
- [ ] 已记录备份恢复流程

---

## 🎯 性能优化（可选）

### 1. 应用优化

- [ ] 已启用 Redis 缓存（如需要）
- [ ] 已配置数据库连接池
- [ ] 已配置静态资源缓存

### 2. 服务器优化

- [ ] 已优化 Nginx 配置
- [ ] 已配置 Gzip 压缩
- [ ] 已配置 HTTP/2（如使用 HTTPS）
- [ ] 已优化数据库配置

---

## ✨ 完成部署

当所有检查项都完成后：

1. **通知相关人员**
   - [ ] 已通知团队成员
   - [ ] 已提供访问地址和账号信息
   - [ ] 已提供使用文档

2. **持续监控**
   - [ ] 监控应用运行状态
   - [ ] 监控服务器资源使用
   - [ ] 监控错误日志

3. **定期维护**
   - [ ] 定期检查日志
   - [ ] 定期更新系统
   - [ ] 定期备份数据
   - [ ] 定期检查安全性

---

## 📞 获取帮助

如遇到问题，请参考：

- [完整部署文档](./DEPLOYMENT.md)
- [快速开始指南](./QUICK_START.md)
- [Docker 部署指南](./docker/README.md)
- [GitHub Issues](https://github.com/your-repo/issues)

---

**祝部署顺利！🎉**

