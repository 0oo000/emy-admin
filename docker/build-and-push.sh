#!/bin/bash

# ================================
# Docker 镜像构建和推送脚本
# ================================

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
IMAGE_NAME="emby-management-system"
VERSION=${1:-latest}
REGISTRY=${DOCKER_REGISTRY:-""}  # 可以设置为 Docker Hub 用户名或私有仓库地址

echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}Emby 管理系统 Docker 镜像构建${NC}"
echo -e "${GREEN}================================${NC}"
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo -e "${RED}错误: Docker 未安装${NC}"
    exit 1
fi

# 返回项目根目录
cd "$(dirname "$0")/.."

echo -e "${YELLOW}步骤 1/4: 清理旧的构建文件...${NC}"
rm -rf dist
rm -rf emby-portal/dist
rm -rf emby-admin/dist

echo -e "${YELLOW}步骤 2/4: 构建 Docker 镜像...${NC}"
if [ -n "$REGISTRY" ]; then
    FULL_IMAGE_NAME="${REGISTRY}/${IMAGE_NAME}:${VERSION}"
else
    FULL_IMAGE_NAME="${IMAGE_NAME}:${VERSION}"
fi

docker build -t "${FULL_IMAGE_NAME}" .

echo -e "${GREEN}✅ 镜像构建成功: ${FULL_IMAGE_NAME}${NC}"

# 如果指定了版本号，同时打上 latest 标签
if [ "$VERSION" != "latest" ]; then
    if [ -n "$REGISTRY" ]; then
        docker tag "${FULL_IMAGE_NAME}" "${REGISTRY}/${IMAGE_NAME}:latest"
    else
        docker tag "${FULL_IMAGE_NAME}" "${IMAGE_NAME}:latest"
    fi
    echo -e "${GREEN}✅ 已打标签: latest${NC}"
fi

echo ""
echo -e "${YELLOW}步骤 3/4: 显示镜像信息...${NC}"
docker images | grep "${IMAGE_NAME}"

echo ""
echo -e "${YELLOW}步骤 4/4: 推送镜像到仓库...${NC}"

# 询问是否推送
read -p "是否推送镜像到仓库? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if [ -z "$REGISTRY" ]; then
        echo -e "${RED}错误: 未设置 DOCKER_REGISTRY 环境变量${NC}"
        echo "请设置环境变量: export DOCKER_REGISTRY=your-registry"
        exit 1
    fi
    
    echo "推送镜像: ${FULL_IMAGE_NAME}"
    docker push "${FULL_IMAGE_NAME}"
    
    if [ "$VERSION" != "latest" ]; then
        echo "推送镜像: ${REGISTRY}/${IMAGE_NAME}:latest"
        docker push "${REGISTRY}/${IMAGE_NAME}:latest"
    fi
    
    echo -e "${GREEN}✅ 镜像推送成功${NC}"
else
    echo -e "${YELLOW}跳过推送步骤${NC}"
fi

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}构建完成！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "镜像名称: ${FULL_IMAGE_NAME}"
echo ""
echo "使用方法:"
echo "  1. 本地运行:"
echo "     docker run -d -p 3000:3000 --env-file .env ${FULL_IMAGE_NAME}"
echo ""
echo "  2. 使用 docker-compose:"
echo "     docker-compose up -d"
echo ""
echo "  3. 拉取镜像（如果已推送）:"
if [ -n "$REGISTRY" ]; then
    echo "     docker pull ${FULL_IMAGE_NAME}"
else
    echo "     （需要先推送到仓库）"
fi
echo ""

