# 🔧 Docker 构建错误修复说明

## 📋 已修复的问题

### ✅ 问题 1: `nest-cli.json: not found`

**错误信息：**
```
failed to solve: failed to compute cache key: failed to calculate checksum of ref 04c1ad07-2a0a-6fd1-5b23-d51991f9d5d9: "/nest-cli.json": not found
```

**问题原因：** 项目缺少 `nest-cli.json` 文件，这是 NestJS 项目的必需配置文件。

**修复状态：** ✅ 已修复

---

### ✅ 问题 2: npm 依赖冲突 (最新修复)

**错误信息：**
```
npm error ERESOLVE could not resolve
npm error Conflicting peer dependency: express@4.21.2
npm error node_modules/express
npm error   peerOptional express@"^4.18.1" from @nestjs/serve-static@4.0.2
```

**问题原因：**
- `package.json` 的 `devDependencies` 中错误地包含了 `express@5.1.0`
- NestJS 10.x 使用的是 Express 4.x（通过 `@nestjs/platform-express`）
- Express 5.x 与 NestJS 10.x 不兼容，导致依赖冲突

**修复内容：**
- ✅ 从 `devDependencies` 中删除了 `express@5.1.0`
- ✅ 保留了 `@types/express@4.17.21`（类型定义）
- ✅ NestJS 已经通过 `@nestjs/platform-express` 包含了正确版本的 Express

**修复状态：** ✅ 已修复

## ✅ 所有问题已修复

**修复内容：**
1. ✅ 添加了 `nest-cli.json` 文件
2. ✅ 优化了 Dockerfile 构建顺序
3. ✅ 修复了 Express 依赖冲突（删除了 devDependencies 中的 express@5.1.0）
4. ✅ 添加了故障排查文档

## 🚀 如何使用修复后的代码

### 方法 1: 拉取最新代码（推荐）

```bash
# 拉取最新代码
git pull origin main

# 清理 Docker 缓存
docker system prune -a

# 重新构建
docker-compose build --no-cache

# 启动服务
docker-compose up -d
```

### 方法 2: 手动添加文件

如果无法拉取代码，可以手动创建 `nest-cli.json` 文件：

**在项目根目录创建 `nest-cli.json` 文件，内容如下：**

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "assets": [
      {
        "include": "**/*.hbs",
        "watchAssets": true
      }
    ]
  }
}
```

然后执行：

```bash
# 清理 Docker 缓存
docker system prune -a

# 重新构建
docker-compose build --no-cache

# 启动服务
docker-compose up -d
```

## 📝 验证修复

### 1. 检查文件是否存在

```bash
# 应该看到 nest-cli.json 文件
ls -la nest-cli.json

# 或在 Windows 上
dir nest-cli.json
```

### 2. 测试构建

```bash
# 构建镜像
docker-compose build

# 应该看到构建成功的输出
```

### 3. 启动服务

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 所有服务应该显示 "Up" 状态
```

### 4. 测试访问

```bash
# 测试健康检查
curl http://localhost:3000/api/v1/health

# 应该返回：
# {"status":"ok","info":{"database":{"status":"up"}}}
```

## 🆘 如果仍然有问题

### 完全清理并重新开始

```bash
# 停止所有容器
docker-compose down -v

# 清理所有 Docker 资源
docker system prune -a --volumes

# 确认 nest-cli.json 存在
ls -la nest-cli.json

# 重新构建（无缓存）
docker-compose build --no-cache

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 查看详细错误日志

```bash
# 查看构建日志
docker-compose build 2>&1 | tee build.log

# 查看运行日志
docker-compose logs -f app
```

## 📚 更多帮助

如果以上方法都无法解决问题，请查看：

1. **[故障排查指南](./docs/TROUBLESHOOTING.md)** - 详细的问题解决方案
2. **[快速开始指南](./docs/QUICK_START.md)** - 完整的部署步骤
3. **[完整部署文档](./docs/DEPLOYMENT.md)** - 深入的部署说明

## 🎯 常见问题

### Q: 为什么我的电脑上没有这个问题？

A: 可能的原因：
- 你的本地环境已经有了这个文件（之前手动创建的）
- 你使用的是本地开发模式，不是 Docker 构建
- 你的 Git 配置忽略了某些文件

### Q: 这个文件是做什么用的？

A: `nest-cli.json` 是 NestJS 框架的配置文件，用于：
- 定义项目结构
- 配置编译选项
- 指定资源文件处理方式

### Q: 为什么 Docker 需要这个文件？

A: 在 Docker 构建过程中，NestJS 需要这个配置文件来正确编译 TypeScript 代码。没有它，构建过程会失败。

## ✅ 检查清单

部署前确认：
- [ ] `nest-cli.json` 文件存在于项目根目录
- [ ] `.env` 文件已配置（从 `.env.docker.example` 或 `.env.prod.example` 复制）
- [ ] Docker 和 Docker Compose 已安装
- [ ] 端口 3000 未被占用

构建时确认：
- [ ] 使用 `--no-cache` 清理缓存
- [ ] 构建过程没有错误
- [ ] 所有阶段都成功完成

启动后确认：
- [ ] 所有容器都在运行 (`docker-compose ps`)
- [ ] 健康检查通过 (`curl http://localhost:3000/api/v1/health`)
- [ ] 可以访问前端页面 (`http://localhost:3000`)
- [ ] 可以登录管理后台 (`http://localhost:3000/admin`)

---

**修复完成！如有其他问题，请参考故障排查文档。** 🎉

