# ================================
# 启动完整微服务架构
# ================================

Write-Host "🚀 启动 WW 项目 - 完整微服务架构" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Docker 是否运行
Write-Host "检查 Docker 状态..." -ForegroundColor Yellow
docker info > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker 未运行，请先启动 Docker Desktop" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker 正在运行" -ForegroundColor Green
Write-Host ""

# 检查配置文件
Write-Host "检查配置文件..." -ForegroundColor Yellow
if (-not (Test-Path "docker-compose.full.yml")) {
    Write-Host "❌ 找不到 docker-compose.full.yml" -ForegroundColor Red
    exit 1
}
Write-Host "✅ 配置文件存在" -ForegroundColor Green
Write-Host ""

# 停止旧容器
Write-Host "停止旧容器..." -ForegroundColor Yellow
docker-compose -f docker-compose.full.yml down 2>&1 | Out-Null
Write-Host "✅ 旧容器已停止" -ForegroundColor Green
Write-Host ""

# 构建镜像
Write-Host "构建 Docker 镜像..." -ForegroundColor Yellow
Write-Host "这可能需要几分钟时间，请耐心等待..." -ForegroundColor Gray
docker-compose -f docker-compose.full.yml build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 镜像构建失败" -ForegroundColor Red
    exit 1
}
Write-Host "✅ 镜像构建成功" -ForegroundColor Green
Write-Host ""

# 启动服务
Write-Host "启动所有服务..." -ForegroundColor Yellow
docker-compose -f docker-compose.full.yml up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ 服务启动失败" -ForegroundColor Red
    exit 1
}
Write-Host "✅ 服务启动成功" -ForegroundColor Green
Write-Host ""

# 等待服务就绪
Write-Host "等待服务就绪..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# 检查服务状态
Write-Host ""
Write-Host "📊 服务状态:" -ForegroundColor Cyan
docker-compose -f docker-compose.full.yml ps

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "🎉 启动完成！" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 访问地址:" -ForegroundColor Yellow
Write-Host "  用户门户: http://localhost/" -ForegroundColor White
Write-Host "  管理后台: http://localhost/admin" -ForegroundColor White
Write-Host "  API 文档: http://localhost/api/v1/docs" -ForegroundColor White
Write-Host ""
Write-Host "  或直接访问各服务:" -ForegroundColor Gray
Write-Host "  后端 API:  http://localhost:3000/api/v1/" -ForegroundColor Gray
Write-Host "  用户门户:  http://localhost:5173" -ForegroundColor Gray
Write-Host "  管理后台:  http://localhost:5174" -ForegroundColor Gray
Write-Host ""
Write-Host "🔑 默认管理员账号:" -ForegroundColor Yellow
Write-Host "  邮箱: admin@emby.local" -ForegroundColor White
Write-Host "  密码: admin123456" -ForegroundColor White
Write-Host ""
Write-Host "📝 查看日志:" -ForegroundColor Yellow
Write-Host "  docker-compose -f docker-compose.full.yml logs -f" -ForegroundColor White
Write-Host ""
Write-Host "🛑 停止服务:" -ForegroundColor Yellow
Write-Host "  docker-compose -f docker-compose.full.yml down" -ForegroundColor White
Write-Host ""

