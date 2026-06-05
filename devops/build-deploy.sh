#!/bin/bash
set -e  # 遇到错误立即退出脚本，确保安全性

echo "============== BUILD START ================"

# 检查 Docker 权限
# ------------------------------------------------
if ! docker info >/dev/null 2>&1; then
    echo "警告: 当前用户没有 Docker 权限，尝试添加 sudo"
    
    # 检查 sudo 权限
    if ! sudo -v >/dev/null 2>&1; then
        echo "错误: 当前用户没有 sudo 权限"
        echo "请执行以下命令之一:"
        echo "1. 将当前用户添加到 docker 组: sudo usermod -aG docker $USER"
        echo "2. 使用有 sudo 权限的用户运行此脚本"
        exit 1
    fi
    
    # 重新定义 docker 命令使用 sudo
    docker() {
        sudo docker "$@"
    }
    echo "已启用 sudo 执行 Docker 命令"
fi

# 环境变量验证与设置
# ------------------------------------------------
if [[ -z "$ENV" ]]; then
    ENV="${env}"  # 兼容旧变量名
fi

# 环境参数验证
case "$ENV" in
    test|plt|dev|uat|prod)
        echo "============== BUILDING FOR $ENV ================"
        ;;
    *)
        echo "错误：无效环境参数！可用选项: test|plt|dev|uat|prod"
        exit 1
        ;;
esac

# 项目配置
# ------------------------------------------------
PROJECT_NAME="internal-ctl-mng-front"
DIST_DIR="dist"  # 构建输出目录
TIMESTAMP=$(date +%Y%m%d%H%M%S)
ARCHIVE_NAME="${PROJECT_NAME}-${ENV}-${TIMESTAMP}.tar.gz"  # 带时间戳的压缩包
CONTAINER_NAME="${PROJECT_NAME}-builder-${RANDOM}"  # 随机容器名避免冲突

# 使用 Docker 容器进行构建
# ------------------------------------------------
echo "============== STARTING DOCKER BUILD CONTAINER ================"

# 使用官方 Node 20 镜像
docker run --rm --name $CONTAINER_NAME \
  -v "$(pwd)":/app \
  -v pnpm-store:/home/node/.pnpm-store \
  -w /app \
  -e PNPM_REGISTRY=https://registry.npmmirror.com \
  node:20 \
  bash -c "\
    echo '============== INSTALLING PNPM ================' && \
    npm install -g pnpm@latest && \
    echo '============== INSTALLING DEPENDENCIES ================' && \
    if [ -f pnpm-lock.yaml ]; then \
      pnpm install --frozen-lockfile --prefer-offline; \
    else \
      echo '警告: 未找到 pnpm-lock.yaml 文件，跳过 --frozen-lockfile 选项'; \
      pnpm install --registry=https://registry.npmmirror.com --prefer-offline; \
    fi && \
    echo '============== BUILDING PROJECT ================' && \
    pnpm build:${ENV} && \
    echo '============== BUILD SUCCESSFUL ================' && \
    echo '============== CREATING DEPLOYMENT PACKAGE ================' && \
    tar -czvf /app/$ARCHIVE_NAME -C /app/$DIST_DIR ."

echo "============== DOCKER BUILD COMPLETED ================"

# 根据不同环境执行不同部署策略
# ------------------------------------------------
if [[ $ENV == 'dev' || $ENV == 'test' || $ENV == 'plt' ]]; then
    # 开发/测试环境：直接传输到服务器
    REMOTE_USER="root"
    REMOTE_SERVER="10.122.39.1"
    REMOTE_DIR="/opt/1panel/www/sites/qr.csszgroup.com/index/internal-ctl"

    echo "============== TRANSFERRING TO ${REMOTE_SERVER} ================"
    ssh "$REMOTE_USER@$REMOTE_SERVER" "
        rm -rf '$REMOTE_DIR' && 
        mkdir -p '$REMOTE_DIR'
         " || {
        echo "远程目录创建失败！"
        exit 1
    }
    
    scp -o StrictHostKeyChecking=no "$ARCHIVE_NAME" "$REMOTE_USER@$REMOTE_SERVER:$REMOTE_DIR/" || {
        echo "文件传输失败！"
        exit 1
    }
    
    ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_SERVER" "tar -xzvf $REMOTE_DIR/$ARCHIVE_NAME -C $REMOTE_DIR/" || {
        echo "文件解压失败！"
        exit 1
    }

    # 验证传输
    echo "============== VERIFYING DEPLOYMENT ================"
    ssh "$REMOTE_USER@$REMOTE_SERVER" "
        ls -lh '$REMOTE_DIR/$ARCHIVE_NAME' && 
        echo '文件大小: \$(du -h $REMOTE_DIR/$ARCHIVE_NAME | cut -f1)'
    "

elif [[ $ENV == 'uat' ]]; then
    # UAT环境：构建Docker镜像并推送到华为云SWR
    echo "============== BUILDING DOCKER IMAGE FOR UAT ================"
    
    # 构建Docker镜像
    docker build -t swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP} \
        -f ./platform-starter/Dockerfile \
        --build-arg ENV=${ENV} \
        . || {
        echo "Docker镜像构建失败！"
        exit 1
    }
    
    echo "============== PUSHING TO HUAWEI SWR ================"
    
    # 登录华为云SWR（使用与后端相同的凭据）
    docker login -u cn-east-4@HPUAHHBGP9LNAIVXH84J -p 35ca7107773f336afd4b6acb77dc5eefca0396f792265987cd0d2dfeb65ff7fb swr.cn-east-4.myhuaweicloud.com || {
        echo "华为云SWR登录失败！"
        exit 1
    }
    
    # 推送镜像
    docker push swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP} || {
        echo "镜像推送失败！"
        exit 1
    }
    
    echo "============== UAT DEPLOYMENT SUCCESSFUL ================"
    echo "镜像地址: swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP}"

elif [[ $ENV == 'prod' ]]; then
    echo "============== BUILDING DOCKER IMAGE FOR PROD ================"
    
    # 构建Docker镜像
    docker build -t swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP} \
        -f ./platform-starter/Dockerfile \
        --build-arg ENV=${ENV} \
        . || {
        echo "Docker镜像构建失败！"
        exit 1
    }
    
    echo "============== PUSHING TO HUAWEI SWR ================"
    
    # 登录华为云SWR（使用与后端相同的凭据）
    docker login -u cn-east-4@HPUAHHBGP9LNAIVXH84J -p 35ca7107773f336afd4b6acb77dc5eefca0396f792265987cd0d2dfeb65ff7fb swr.cn-east-4.myhuaweicloud.com || {
        echo "华为云SWR登录失败！"
        exit 1
    }
    
    # 推送镜像
    docker push swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP} || {
        echo "镜像推送失败！"
        exit 1
    }
    
    echo "============== UAT DEPLOYMENT SUCCESSFUL ================"
    echo "镜像地址: swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP}"
    
else
    echo 'Please enter right environment! eg: test|plt|dev|uat|prod'
    exit 1
fi

echo "============== DEPLOYMENT SUCCESSFUL ================"

# 清理 (可选)
# ------------------------------------------------
# rm -f "$ARCHIVE_NAME"

echo "============== BUILD FINISHED ================"
