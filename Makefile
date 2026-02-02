.PHONY: help build up down restart logs ps clean backup restore

# 默认目标
help:
	@echo "Emby 管理系统 - 可用命令："
	@echo ""
	@echo "  make build          - 构建 Docker 镜像"
	@echo "  make up             - 启动所有服务"
	@echo "  make up-prod        - 启动生产环境服务（使用外部数据库）"
	@echo "  make down           - 停止所有服务"
	@echo "  make restart        - 重启应用服务"
	@echo "  make logs           - 查看应用日志"
	@echo "  make logs-all       - 查看所有服务日志"
	@echo "  make ps             - 查看服务状态"
	@echo "  make clean          - 停止并删除所有容器和数据卷"
	@echo "  make backup         - 备份数据库"
	@echo "  make restore        - 恢复数据库"
	@echo "  make shell          - 进入应用容器"
	@echo "  make db-shell       - 进入数据库容器"
	@echo "  make health         - 检查应用健康状态"
	@echo "  make install        - 安装本地开发依赖"
	@echo "  make dev            - 启动本地开发环境"
	@echo ""

# 构建镜像
build:
	@echo "🔨 构建 Docker 镜像..."
	docker-compose build

# 启动服务（完整版）
up:
	@echo "🚀 启动所有服务..."
	docker-compose up -d
	@echo "✅ 服务已启动"
	@echo "📊 查看状态: make ps"
	@echo "📝 查看日志: make logs"

# 启动服务（生产版）
up-prod:
	@echo "🚀 启动生产环境服务..."
	docker-compose -f docker-compose.prod.yml up -d
	@echo "✅ 服务已启动"
	@echo "📊 查看状态: make ps"
	@echo "📝 查看日志: make logs"

# 停止服务
down:
	@echo "🛑 停止所有服务..."
	docker-compose down
	@echo "✅ 服务已停止"

# 重启应用
restart:
	@echo "🔄 重启应用服务..."
	docker-compose restart app
	@echo "✅ 应用已重启"

# 查看应用日志
logs:
	docker-compose logs -f app

# 查看所有日志
logs-all:
	docker-compose logs -f

# 查看服务状态
ps:
	docker-compose ps

# 清理所有容器和数据卷
clean:
	@echo "⚠️  警告: 这将删除所有容器和数据卷！"
	@read -p "确认继续? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose down -v; \
		echo "✅ 清理完成"; \
	else \
		echo "❌ 已取消"; \
	fi

# 备份数据库
backup:
	@echo "💾 备份数据库..."
	@mkdir -p backups
	docker-compose exec -T mysql mysqldump -u root -p$${DB_ROOT_PASSWORD:-root123456} $${DB_NAME:-emby_management} > backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "✅ 备份完成: backups/backup_$$(date +%Y%m%d_%H%M%S).sql"

# 恢复数据库
restore:
	@echo "📥 恢复数据库..."
	@read -p "请输入备份文件路径: " backup_file; \
	if [ -f "$$backup_file" ]; then \
		docker-compose exec -T mysql mysql -u root -p$${DB_ROOT_PASSWORD:-root123456} $${DB_NAME:-emby_management} < $$backup_file; \
		echo "✅ 恢复完成"; \
	else \
		echo "❌ 文件不存在: $$backup_file"; \
	fi

# 进入应用容器
shell:
	docker-compose exec app sh

# 进入数据库容器
db-shell:
	docker-compose exec mysql bash

# 健康检查
health:
	@echo "🏥 检查应用健康状态..."
	@curl -f http://localhost:3000/api/v1/health || echo "❌ 健康检查失败"

# 安装本地开发依赖
install:
	@echo "📦 安装后端依赖..."
	npm install
	@echo "📦 安装用户门户依赖..."
	cd emby-portal && npm install
	@echo "📦 安装管理后台依赖..."
	cd emby-admin && npm install
	@echo "✅ 依赖安装完成"

# 启动本地开发环境
dev:
	@echo "🚀 启动本地开发环境..."
	@echo "请在不同的终端窗口运行以下命令："
	@echo ""
	@echo "  终端 1 (后端):     npm run start:dev"
	@echo "  终端 2 (用户门户): cd emby-portal && npm run dev"
	@echo "  终端 3 (管理后台): cd emby-admin && npm run dev"
	@echo ""

