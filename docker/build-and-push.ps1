# ================================
# Docker 镜像构建和推送脚本 (PowerShell)
# ================================

param(
    [string]$Version = "latest",
    [string]$Registry = $env:DOCKER_REGISTRY
)

# 配置
$ImageName = "emby-management-system"

Write-Host "================================" -ForegroundColor Green
Write-Host "Emby 管理系统 Docker 镜像构建" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""

# 检查 Docker 是否安装
try {
    docker --version | Out-Null
} catch {
    Write-Host "错误: Docker 未安装" -ForegroundColor Red
    exit 1
}

# 返回项目根目录
Set-Location (Join-Path $PSScriptRoot "..")

Write-Host "步骤 1/4: 清理旧的构建文件..." -ForegroundColor Yellow
if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" }
if (Test-Path "emby-portal/dist") { Remove-Item -Recurse -Force "emby-portal/dist" }
if (Test-Path "emby-admin/dist") { Remove-Item -Recurse -Force "emby-admin/dist" }

Write-Host "步骤 2/4: 构建 Docker 镜像..." -ForegroundColor Yellow
if ($Registry) {
    $FullImageName = "${Registry}/${ImageName}:${Version}"
} else {
    $FullImageName = "${ImageName}:${Version}"
}

docker build -t $FullImageName .

if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: 镜像构建失败" -ForegroundColor Red
    exit 1
}

Write-Host "✅ 镜像构建成功: $FullImageName" -ForegroundColor Green

# 如果指定了版本号，同时打上 latest 标签
if ($Version -ne "latest") {
    if ($Registry) {
        docker tag $FullImageName "${Registry}/${ImageName}:latest"
    } else {
        docker tag $FullImageName "${ImageName}:latest"
    }
    Write-Host "✅ 已打标签: latest" -ForegroundColor Green
}

Write-Host ""
Write-Host "步骤 3/4: 显示镜像信息..." -ForegroundColor Yellow
docker images | Select-String $ImageName

Write-Host ""
Write-Host "步骤 4/4: 推送镜像到仓库..." -ForegroundColor Yellow

# 询问是否推送
$Push = Read-Host "是否推送镜像到仓库? (y/N)"
if ($Push -eq "y" -or $Push -eq "Y") {
    if (-not $Registry) {
        Write-Host "错误: 未设置 DOCKER_REGISTRY 环境变量" -ForegroundColor Red
        Write-Host "请设置环境变量: `$env:DOCKER_REGISTRY='your-registry'" -ForegroundColor Yellow
        exit 1
    }
    
    Write-Host "推送镜像: $FullImageName"
    docker push $FullImageName
    
    if ($Version -ne "latest") {
        Write-Host "推送镜像: ${Registry}/${ImageName}:latest"
        docker push "${Registry}/${ImageName}:latest"
    }
    
    Write-Host "✅ 镜像推送成功" -ForegroundColor Green
} else {
    Write-Host "跳过推送步骤" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "构建完成！" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "镜像名称: $FullImageName"
Write-Host ""
Write-Host "使用方法:"
Write-Host "  1. 本地运行:"
Write-Host "     docker run -d -p 3000:3000 --env-file .env $FullImageName"
Write-Host ""
Write-Host "  2. 使用 docker-compose:"
Write-Host "     docker-compose up -d"
Write-Host ""
Write-Host "  3. 拉取镜像（如果已推送）:"
if ($Registry) {
    Write-Host "     docker pull $FullImageName"
} else {
    Write-Host "     （需要先推送到仓库）"
}
Write-Host ""

