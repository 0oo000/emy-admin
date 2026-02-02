# 🚀 快速开始指南

本指南帮助您在 5 分钟内快速部署 Emby 管理系统。

---

## 📦 方式一：使用 Docker（推荐）

### 前置要求
- 已安装 Docker 和 Docker Compose
- 服务器有至少 2GB 可用内存

### 快速部署步骤

```bash
# 1. 获取项目代码
git clone <repository-url>
cd emby-management-system

# 或解压项目压缩包
unzip emby-management-system.zip
cd emby-management-system

# 2. 配置环境变量
cp .env.docker.example .env

# 3. 编辑环境变量（可选，使用默认配置也可以）
nano .env

# 4. 启动服务
docker-compose up -d

# 5. 查看服务状态
docker-compose ps

# 6. 查看日志
docker-compose logs -f app
```

### 访问应用

- **API 地址**: `http://your-server-ip:3000`
- **健康检查**: `http://your-server-ip:3000/api/v1/health`
- **API 文档**: `http://your-server-ip:3000/api/docs`

**默认管理员账号：**
- 邮箱: `admin@emby.local`
- 密码: `admin123456`

### 配置反向代理

应用运行在 3000 端口，您需要配置反向代理（Nginx/Caddy/Traefik）来提供域名访问。

**Nginx 最简配置：**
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

---

## 🐳 方式二：使用预构建镜像

如果您收到的是预构建的 Docker 镜像文件：

```bash
# 1. 加载镜像
docker load -i emby-management-system.tar

# 2. 创建 .env 文件
cat > .env << EOF
DB_HOST=mysql
DB_PASSWORD=your_secure_password
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
EOF

# 3. 创建 docker-compose.yml（或使用项目提供的）
# 参考项目中的 docker-compose.yml

# 4. 启动服务
docker-compose up -d
```

---

## 💻 方式三：本地部署

### 前置要求
- Node.js 18+
- MySQL 8.0+
- npm 9+

### 快速部署步骤

```bash
# 1. 安装依赖
npm install
cd emby-portal && npm install && cd ..
cd emby-admin && npm install && cd ..

# 2. 配置环境变量
cp .env.example .env
nano .env  # 修改数据库配置

# 3. 创建数据库
mysql -u root -p << EOF
CREATE DATABASE emby_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'emby_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON emby_management.* TO 'emby_user'@'localhost';
FLUSH PRIVILEGES;
EOF

# 4. 构建项目
npm run build
cd emby-portal && npm run build && cd ..
cd emby-admin && npm run build && cd ..

# 5. 启动服务（使用 PM2）
npm install -g pm2
pm2 start dist/main.js --name emby-app
pm2 save
pm2 startup
```

---

## 🔧 使用外部数据库

如果您已有 MySQL 数据库，只需修改 `.env` 文件：

```bash
# 修改数据库配置
DB_HOST=your-mysql-host
DB_PORT=3306
DB_NAME=your-database-name
DB_USER=your-database-user
DB_PASSWORD=your-database-password

# 注释掉 docker-compose.yml 中的 mysql 服务
# 然后只启动应用容器
docker-compose up -d app
```

---

## 📊 验证部署

### 1. 检查服务状态

```bash
# Docker 部署
docker-compose ps

# 本地部署
pm2 status
```

### 2. 测试健康检查

```bash
curl http://localhost:3000/api/v1/health
```

预期响应：
```json
{
  "status": "ok",
  "info": {
    "database": {
      "status": "up"
    }
  }
}
```

### 3. 测试登录

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@emby.local",
    "password": "admin123456"
  }'
```

---

## 🛠️ 常用命令

### Docker 部署

```bash
# 查看日志
docker-compose logs -f app

# 重启服务
docker-compose restart app

# 停止服务
docker-compose stop

# 完全删除（包括数据）
docker-compose down -v

# 更新应用
git pull
docker-compose build
docker-compose up -d
```

### 本地部署

```bash
# 查看日志
pm2 logs emby-app

# 重启服务
pm2 restart emby-app

# 停止服务
pm2 stop emby-app

# 更新应用
git pull
npm run build
pm2 restart emby-app
```

---

## 🔒 安全建议

### 生产环境必做：

1. **修改默认密码**
   - 首次登录后立即修改管理员密码

2. **修改 JWT 密钥**
   ```bash
   # 生成随机密钥
   openssl rand -hex 32
   
   # 在 .env 中设置
   JWT_SECRET=<生成的密钥>
   JWT_REFRESH_SECRET=<另一个生成的密钥>
   ```

3. **修改数据库密码**
   ```bash
   # 在 .env 中设置强密码
   DB_PASSWORD=<强密码>
   DB_ROOT_PASSWORD=<强密码>
   ```

4. **配置 HTTPS**
   - 使用 Let's Encrypt 或其他 SSL 证书
   - 配置反向代理强制 HTTPS

5. **配置防火墙**
   ```bash
   # 只开放必要端口
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

---

## ❓ 遇到问题？

### 常见问题

1. **端口被占用**
   ```bash
   # 修改 .env 中的端口
   APP_PORT=3001
   ```

2. **数据库连接失败**
   ```bash
   # 检查数据库是否运行
   docker-compose ps mysql
   
   # 查看数据库日志
   docker-compose logs mysql
   ```

3. **容器无法启动**
   ```bash
   # 查看详细日志
   docker-compose logs -f
   ```

### 获取帮助

- 查看完整文档: [DEPLOYMENT.md](./DEPLOYMENT.md)
- 提交 Issue: [GitHub Issues]
- 联系支持: support@example.com

---

## 📚 下一步

- 📖 阅读 [完整部署文档](./DEPLOYMENT.md)
- 🔧 配置 [Emby 服务器集成](./docs/emby-integration.md)
- 🤖 设置 [Telegram 机器人](./docs/telegram-bot.md)
- 💰 配置 [支付网关](./docs/payment-gateway.md)

---

## 📄 许可证

MIT License - 详见 LICENSE 文件

