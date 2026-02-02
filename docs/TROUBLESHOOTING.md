# 🔧 故障排查指南

本文档列出了常见问题及其解决方案。

---

## 🐳 Docker 构建问题

### 问题 1: npm 依赖冲突 ⚠️ 最常见

**错误信息：**
```
npm error ERESOLVE could not resolve
npm error Conflicting peer dependency: express@4.21.2
npm error node_modules/express
npm error   peerOptional express@"^4.18.1" from @nestjs/serve-static@4.0.2
npm error   peer express@">= 4.11" from express-rate-limit@8.1.0
```

**原因：**
`package.json` 的 `devDependencies` 中包含了与 NestJS 不兼容的 Express 版本（Express 5.x），而 NestJS 10.x 需要 Express 4.x。

**解决方案：**

✅ **已修复！** 已从 `devDependencies` 中删除了冲突的 Express 版本。

如果您仍然遇到此问题：

1. **拉取最新代码：**
   ```bash
   git pull origin main
   ```

2. **清理 Docker 缓存：**
   ```bash
   docker system prune -a
   ```

3. **重新构建：**
   ```bash
   docker-compose build --no-cache
   docker-compose up -d
   ```

4. **如果问题持续，删除 package-lock.json：**
   ```bash
   rm -rf package-lock.json node_modules
   npm install
   git add package-lock.json
   git commit -m "fix: regenerate package-lock.json"
   ```

**详细说明：** 查看 [NPM_DEPENDENCY_FIX.md](../NPM_DEPENDENCY_FIX.md)

---

### 问题 2: `nest-cli.json: not found`

**错误信息：**
```
failed to solve: failed to compute cache key: failed to calculate checksum of ref 04c1ad07-2a0a-6fd1-5b23-d51991f9d5d9: "/nest-cli.json": not found
```

**原因：**
项目缺少 `nest-cli.json` 文件，这是 NestJS 项目的配置文件。

**解决方案：**

✅ **已修复！** 项目根目录现在已包含 `nest-cli.json` 文件。

如果您仍然遇到此问题，请确保：
1. 从最新代码重新拉取项目
2. 确认项目根目录存在 `nest-cli.json` 文件
3. 清理 Docker 缓存后重新构建：
   ```bash
   docker system prune -a
   docker-compose build --no-cache
   ```

---

### 问题 3: Docker 构建缓存问题

**症状：**
- 修改代码后构建没有生效
- 构建使用了旧的文件

**解决方案：**

```bash
# 清理所有 Docker 缓存
docker system prune -a

# 无缓存重新构建
docker-compose build --no-cache

# 重启服务
docker-compose up -d
```

---

### 问题 4: 端口被占用

**错误信息：**
```
Error starting userland proxy: listen tcp4 0.0.0.0:3000: bind: address already in use
```

**解决方案：**

**方法 1：修改端口**
```bash
# 编辑 .env 文件
nano .env

# 修改端口
APP_PORT=3001
```

**方法 2：停止占用端口的进程**
```bash
# Linux/macOS
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

### 问题 4: 数据库连接失败

**错误信息：**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**解决方案：**

**检查 1：确认数据库配置**
```bash
# 查看 .env 文件
cat .env | grep DB_

# 确保配置正确
DB_HOST=mysql  # Docker 内使用服务名
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=emby_management
```

**检查 2：确认数据库服务运行**
```bash
# 查看所有服务状态
docker-compose ps

# 查看数据库日志
docker-compose logs mysql
```

**检查 3：测试数据库连接**
```bash
# 进入应用容器
docker-compose exec app sh

# 测试连接
nc -zv mysql 3306
```

---

## 🌐 前端问题

### 问题 5: 前端页面空白

**可能原因：**
1. API 地址配置错误
2. 后端服务未启动
3. CORS 配置问题

**解决方案：**

**检查 1：确认后端服务**
```bash
# 测试健康检查
curl http://localhost:3000/api/v1/health

# 应该返回：
# {"status":"ok","info":{"database":{"status":"up"}}}
```

**检查 2：查看浏览器控制台**
- 打开浏览器开发者工具（F12）
- 查看 Console 和 Network 标签
- 检查是否有 API 请求错误

**检查 3：检查前端配置**
```bash
# 用户门户
cat emby-portal/.env

# 管理后台
cat emby-admin/.env

# 确保 API 地址正确
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

---

### 问题 6: 登录失败

**症状：**
- 输入正确的账号密码仍然无法登录
- 提示"用户名或密码错误"

**解决方案：**

**检查 1：确认默认账号**
```
邮箱: admin@emby.local
密码: admin123456
```

**检查 2：检查数据库**
```bash
# 进入数据库容器
docker-compose exec mysql bash

# 登录 MySQL
mysql -u root -p

# 查看用户表
USE emby_management;
SELECT id, email, role FROM users;
```

**检查 3：重置管理员密码**
```sql
-- 在 MySQL 中执行
UPDATE users 
SET password = '$2b$10$YourHashedPassword' 
WHERE email = 'admin@emby.local';
```

---

## 🔒 权限问题

### 问题 7: 文件权限错误

**错误信息：**
```
EACCES: permission denied
```

**解决方案：**

**Linux/macOS:**
```bash
# 修改文件所有权
sudo chown -R $USER:$USER .

# 修改文件权限
chmod -R 755 .
```

**Docker 容器内:**
```bash
# 在 Dockerfile 中添加
RUN chown -R node:node /app
USER node
```

---

## 📦 依赖问题

### 问题 8: npm install 失败

**错误信息：**
```
npm ERR! code EINTEGRITY
```

**解决方案：**

```bash
# 清理 npm 缓存
npm cache clean --force

# 删除 node_modules 和 package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

---

### 问题 9: 依赖版本冲突

**错误信息：**
```
npm ERR! peer dep missing
```

**解决方案：**

```bash
# 使用 --legacy-peer-deps
npm install --legacy-peer-deps

# 或使用 --force
npm install --force
```

---

## 🚀 性能问题

### 问题 10: 应用启动慢

**症状：**
- 容器启动后需要很长时间才能访问
- 健康检查一直失败

**解决方案：**

**检查 1：查看日志**
```bash
docker-compose logs -f app
```

**检查 2：增加健康检查等待时间**
```yaml
# 在 docker-compose.yml 中修改
healthcheck:
  start_period: 60s  # 增加到 60 秒
```

**检查 3：检查资源使用**
```bash
# 查看容器资源使用
docker stats
```

---

## 🔍 调试技巧

### 进入容器调试

```bash
# 进入应用容器
docker-compose exec app sh

# 进入数据库容器
docker-compose exec mysql bash

# 查看环境变量
env

# 查看文件结构
ls -la

# 测试网络连接
ping mysql
nc -zv mysql 3306
```

### 查看详细日志

```bash
# 查看应用日志
docker-compose logs -f app

# 查看数据库日志
docker-compose logs -f mysql

# 查看所有日志
docker-compose logs -f

# 查看最近 100 行日志
docker-compose logs --tail=100 app
```

### 重启服务

```bash
# 重启单个服务
docker-compose restart app

# 重启所有服务
docker-compose restart

# 停止并重新启动
docker-compose down
docker-compose up -d
```

---

## 📞 获取更多帮助

如果以上方法都无法解决您的问题：

1. **查看完整日志**
   ```bash
   docker-compose logs -f > logs.txt
   ```

2. **检查系统信息**
   ```bash
   docker version
   docker-compose version
   node --version
   npm --version
   ```

3. **提供以下信息**
   - 操作系统和版本
   - Docker 和 Docker Compose 版本
   - 完整的错误日志
   - 使用的配置文件（隐藏敏感信息）

4. **联系技术支持**
   - GitHub Issues
   - 邮箱: support@example.com

---

## ✅ 常用检查清单

部署前检查：
- [ ] Docker 和 Docker Compose 已安装
- [ ] 端口 3000 未被占用
- [ ] `.env` 文件已配置
- [ ] 数据库连接信息正确
- [ ] JWT 密钥已生成

部署后检查：
- [ ] 所有容器都在运行 (`docker-compose ps`)
- [ ] 健康检查通过 (`curl http://localhost:3000/api/v1/health`)
- [ ] 可以访问前端页面
- [ ] 可以登录管理后台
- [ ] API 文档可以访问 (`http://localhost:3000/api/docs`)

---

**祝您使用愉快！如有问题，请参考本文档或联系技术支持。** 🎉

