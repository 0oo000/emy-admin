# Emby 管理系统部署文档

本文档提供了 Emby 管理系统的详细部署指南，包括 Docker 部署和本地部署两种方式。

---

## 📋 目录

- [系统要求](#系统要求)
- [Docker 部署（推荐）](#docker-部署推荐)
- [本地部署](#本地部署)
- [配置说明](#配置说明)
- [常见问题](#常见问题)

---

## 🖥️ 系统要求

### Docker 部署
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **内存**: 最低 2GB，推荐 4GB+
- **磁盘**: 最低 10GB 可用空间

### 本地部署
- **Node.js**: 18.x 或 20.x
- **npm**: 9.x+
- **MySQL**: 8.0+
- **Redis**: 7.x（可选）
- **内存**: 最低 2GB，推荐 4GB+
- **磁盘**: 最低 5GB 可用空间

---

## 🐳 Docker 部署（推荐）

Docker 部署是最简单、最可靠的部署方式，避免了环境配置和依赖问题。

### 1. 准备工作

#### 1.1 安装 Docker 和 Docker Compose

**Ubuntu/Debian:**
```bash
# 安装 Docker
curl -fsSL https://get.docker.com | bash

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

**CentOS/RHEL:**
```bash
# 安装 Docker
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 1.2 获取项目代码

```bash
# 克隆项目（或解压项目压缩包）
git clone <repository-url>
cd emby-management-system

# 或者如果是压缩包
unzip emby-management-system.zip
cd emby-management-system
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.docker.example .env

# 编辑环境变量
nano .env  # 或使用 vi、vim 等编辑器
```

**重要配置项：**

```bash
# 应用端口（用于反向代理）
APP_PORT=3000

# 数据库配置（使用内置 MySQL）
DB_HOST=mysql
DB_PASSWORD=your_secure_password_here

# JWT 密钥（⚠️ 生产环境必须修改！）
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)

# 默认管理员账号
DEFAULT_ADMIN_EMAIL=admin@emby.local
DEFAULT_ADMIN_PASSWORD=admin123456
```

### 3. 启动服务

#### 3.1 使用内置数据库（推荐新手）

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

#### 3.2 使用外部数据库

如果您已有 MySQL 数据库，可以使用外部数据库：

1. **修改 `.env` 文件：**
```bash
DB_HOST=your-mysql-host
DB_PORT=3306
DB_NAME=your-database-name
DB_USER=your-database-user
DB_PASSWORD=your-database-password
```

2. **修改 `docker-compose.yml`，注释掉 MySQL 服务：**
```yaml
# 注释掉以下部分
# mysql:
#   image: mysql:8.0
#   ...
```

3. **启动应用：**
```bash
docker-compose up -d app
```

### 4. 访问应用

服务启动后，可以通过以下地址访问：

- **API 接口**: `http://your-server-ip:3000/api/v1`
- **API 文档**: `http://your-server-ip:3000/api/docs`
- **健康检查**: `http://your-server-ip:3000/api/v1/health`

**默认管理员账号：**
- 邮箱: `admin@emby.local`
- 密码: `admin123456`（请在首次登录后修改）

### 5. 配置反向代理

由于应用只暴露 3000 端口，您需要使用反向代理工具（如 Nginx、Caddy、Traefik）来提供域名访问和 HTTPS。

**Nginx 配置示例：**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 证书配置
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # 反向代理到应用
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 6. 常用 Docker 命令

```bash
# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f app        # 查看应用日志
docker-compose logs -f mysql      # 查看数据库日志

# 重启服务
docker-compose restart app

# 停止服务
docker-compose stop

# 停止并删除容器
docker-compose down

# 停止并删除容器和数据卷（⚠️ 会删除数据库数据）
docker-compose down -v

# 更新镜像
docker-compose pull
docker-compose up -d

# 进入容器
docker-compose exec app sh        # 进入应用容器
docker-compose exec mysql bash    # 进入数据库容器
```

---

## 💻 本地部署

本地部署适合开发环境或需要自定义配置的场景。

### 1. 安装依赖

#### 1.1 安装 Node.js

**Ubuntu/Debian:**
```bash
# 使用 NodeSource 仓库安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 验证安装
node --version
npm --version
```

**CentOS/RHEL:**
```bash
# 使用 NodeSource 仓库安装 Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node --version
npm --version
```

**macOS:**
```bash
# 使用 Homebrew 安装
brew install node@18

# 验证安装
node --version
npm --version
```

**Windows:**
- 下载并安装 Node.js 18 LTS: https://nodejs.org/

#### 1.2 安装 MySQL

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y mysql-server

# 启动 MySQL
sudo systemctl start mysql
sudo systemctl enable mysql

# 安全配置
sudo mysql_secure_installation
```

**CentOS/RHEL:**
```bash
sudo yum install -y mysql-server

# 启动 MySQL
sudo systemctl start mysqld
sudo systemctl enable mysqld

# 获取临时密码
sudo grep 'temporary password' /var/log/mysqld.log

# 安全配置
sudo mysql_secure_installation
```

**macOS:**
```bash
brew install mysql

# 启动 MySQL
brew services start mysql

# 安全配置
mysql_secure_installation
```

#### 1.3 安装 Redis（可选）

```bash
# Ubuntu/Debian
sudo apt-get install -y redis-server
sudo systemctl start redis
sudo systemctl enable redis

# CentOS/RHEL
sudo yum install -y redis
sudo systemctl start redis
sudo systemctl enable redis

# macOS
brew install redis
brew services start redis
```

### 2. 配置数据库

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库和用户
CREATE DATABASE emby_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'emby_user'@'localhost' IDENTIFIED BY 'your_password_here';
GRANT ALL PRIVILEGES ON emby_management.* TO 'emby_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. 配置项目

```bash
# 进入项目目录
cd emby-management-system

# 复制环境变量文件
cp .env.example .env

# 编辑环境变量
nano .env
```

**配置示例：**
```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=emby_management
DB_USER=emby_user
DB_PASSWORD=your_password_here

# Redis 配置（如果不使用 Redis，设置为 false）
REDIS_ENABLED=false
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT 配置
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)

# 应用配置
PORT=3000
NODE_ENV=production

# 默认管理员
DEFAULT_ADMIN_EMAIL=admin@emby.local
DEFAULT_ADMIN_PASSWORD=admin123456
```

### 4. 安装项目依赖

```bash
# 安装后端依赖
npm install

# 安装用户门户依赖
cd emby-portal
npm install
cd ..

# 安装管理后台依赖
cd emby-admin
npm install
cd ..
```

### 5. 构建项目

```bash
# 构建后端
npm run build

# 构建用户门户
cd emby-portal
npm run build
cd ..

# 构建管理后台
cd emby-admin
npm run build
cd ..
```

### 6. 启动服务

#### 6.1 使用 PM2（推荐生产环境）

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start dist/main.js --name emby-app

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status

# 查看日志
pm2 logs emby-app

# 重启应用
pm2 restart emby-app

# 停止应用
pm2 stop emby-app
```

#### 6.2 直接启动

```bash
# 生产模式启动
npm run start:prod

# 或使用 node 直接启动
node dist/main.js
```

### 7. 配置反向代理

参考 Docker 部署中的 Nginx 配置示例。

---

## ⚙️ 配置说明

### 环境变量详解

| 变量名 | 说明 | 默认值 | 必填 |
|--------|------|--------|------|
| `DB_HOST` | 数据库主机地址 | `localhost` | ✅ |
| `DB_PORT` | 数据库端口 | `3306` | ✅ |
| `DB_NAME` | 数据库名称 | `emby_management` | ✅ |
| `DB_USER` | 数据库用户名 | `emby_user` | ✅ |
| `DB_PASSWORD` | 数据库密码 | - | ✅ |
| `REDIS_ENABLED` | 是否启用 Redis | `false` | ❌ |
| `REDIS_HOST` | Redis 主机地址 | `localhost` | ❌ |
| `REDIS_PORT` | Redis 端口 | `6379` | ❌ |
| `REDIS_PASSWORD` | Redis 密码 | - | ❌ |
| `JWT_SECRET` | JWT 密钥 | - | ✅ |
| `JWT_EXPIRES_IN` | JWT 过期时间 | `7d` | ❌ |
| `JWT_REFRESH_SECRET` | 刷新令牌密钥 | - | ✅ |
| `JWT_REFRESH_EXPIRES_IN` | 刷新令牌过期时间 | `30d` | ❌ |
| `PORT` | 应用端口 | `3000` | ❌ |
| `NODE_ENV` | 运行环境 | `production` | ❌ |
| `DEFAULT_ADMIN_EMAIL` | 默认管理员邮箱 | `admin@emby.local` | ❌ |
| `DEFAULT_ADMIN_PASSWORD` | 默认管理员密码 | `admin123456` | ❌ |

---

## ❓ 常见问题

### 1. Docker 容器无法启动

**检查日志：**
```bash
docker-compose logs app
```

**常见原因：**
- 端口被占用：修改 `.env` 中的 `APP_PORT`
- 数据库连接失败：检查数据库配置
- 内存不足：增加 Docker 内存限制

### 2. 数据库连接失败

**检查数据库是否运行：**
```bash
# Docker 部署
docker-compose ps mysql

# 本地部署
sudo systemctl status mysql
```

**检查数据库配置：**
- 确认 `.env` 中的数据库配置正确
- 确认数据库用户有足够权限
- 确认防火墙未阻止连接

### 3. 前端无法访问后端 API

**检查 CORS 配置：**
- 后端已配置允许所有来源的 CORS 请求
- 如果使用反向代理，确保正确转发请求头

### 4. 如何更新应用

**Docker 部署：**
```bash
# 拉取最新代码
git pull

# 重新构建镜像
docker-compose build

# 重启服务
docker-compose up -d
```

**本地部署：**
```bash
# 拉取最新代码
git pull

# 安装依赖
npm install

# 重新构建
npm run build

# 重启服务
pm2 restart emby-app
```

### 5. 如何备份数据

**Docker 部署：**
```bash
# 备份数据库
docker-compose exec mysql mysqldump -u root -p emby_management > backup.sql

# 备份数据卷
docker run --rm -v emby-management-system_mysql_data:/data -v $(pwd):/backup alpine tar czf /backup/mysql_data_backup.tar.gz -C /data .
```

**本地部署：**
```bash
# 备份数据库
mysqldump -u emby_user -p emby_management > backup.sql
```

### 6. 如何恢复数据

**Docker 部署：**
```bash
# 恢复数据库
docker-compose exec -T mysql mysql -u root -p emby_management < backup.sql
```

**本地部署：**
```bash
# 恢复数据库
mysql -u emby_user -p emby_management < backup.sql
```

---

## 📞 技术支持

如有问题，请通过以下方式联系：

- **GitHub Issues**: [项目 Issues 页面]
- **邮箱**: support@example.com
- **文档**: [在线文档地址]

---

## 📄 许可证

本项目采用 MIT 许可证。详见 LICENSE 文件。

