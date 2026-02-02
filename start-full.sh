#!/bin/bash

# ================================
# 启动完整微服务架构
# ================================

echo "🚀 启动 WW 项目 - 完整微服务架构"
echo "================================"
echo ""

# 检查 Docker 是否运行
echo "检查 Docker 状态..."
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker 未运行，请先启动 Docker"
    exit 1
fi
echo "✅ Docker 正在运行"
echo ""

# 检查配置文件
echo "检查配置文件..."
if [ ! -f "docker-compose.full.yml" ]; then
    echo "❌ 找不到 docker-compose.full.yml"
    exit 1
fi
echo "✅ 配置文件存在"
echo ""

# 停止旧容器
echo "停止旧容器..."
docker-compose -f docker-compose.full.yml down > /dev/null 2>&1
echo "✅ 旧容器已停止"
echo ""

# 构建镜像
echo "构建 Docker 镜像..."
echo "这可能需要几分钟时间，请耐心等待..."
if ! docker-compose -f docker-compose.full.yml build; then
    echo "❌ 镜像构建失败"
    exit 1
fi
echo "✅ 镜像构建成功"
echo ""

# 启动服务
echo "启动所有服务..."
if ! docker-compose -f docker-compose.full.yml up -d; then
    echo "❌ 服务启动失败"
    exit 1
fi
echo "✅ 服务启动成功"
echo ""

# 等待服务就绪
echo "等待服务就绪..."
sleep 15

# 检查服务状态
echo ""
echo "📊 服务状态:"
docker-compose -f docker-compose.full.yml ps

echo ""
echo "================================"
echo "🎉 启动完成！"
echo "================================"
echo ""
echo "📍 访问地址:"
echo "  用户门户: http://localhost/"
echo "  管理后台: http://localhost/admin"
echo "  API 文档: http://localhost/api/v1/docs"
echo ""
echo "  或直接访问各服务:"
echo "  后端 API:  http://localhost:3000/api/v1/"
echo "  用户门户:  http://localhost:5173"
echo "  管理后台:  http://localhost:5174"
echo ""
echo "🔑 默认管理员账号:"
echo "  邮箱: admin@emby.local"
echo "  密码: admin123456"
echo ""
echo "📝 查看日志:"
echo "  docker-compose -f docker-compose.full.yml logs -f"
echo ""
echo "🛑 停止服务:"
echo "  docker-compose -f docker-compose.full.yml down"
echo ""

