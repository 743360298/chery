#!/bin/bash
set -e

echo "============== BUILD START ================"

# 检查 Docker 权限（精简版，无冗余提示）
if ! docker info >/dev/null 2>&1; then
    sudo -v >/dev/null 2>&1 || { echo "错误: 无 Docker 及 sudo 权限，无法继续"; exit 1; }
    docker() { sudo docker "$@"; }
fi

ENV="${ENV:-${env}}"
case "$ENV" in
    test|plt|dev|uat|prod) echo "============== BUILDING FOR $ENV ================" ;;
    *) echo "错误：无效环境！可用: test|plt|dev|uat|prod"; exit 1 ;;
esac

# 项目配置（精简，仅保留核心变量，去除无用注释）
PROJECT_NAME="internal-ctl-mng-front"
DIST_DIR="dist"
TIMESTAMP=$(date +%Y%m%d%H%M%S)
ARCHIVE_NAME="${PROJECT_NAME}-${ENV}-${TIMESTAMP}.tar.gz"
CONTAINER_NAME="${PROJECT_NAME}-builder-${RANDOM}"
# test环境镜像配置（精简，仅保留必要变量）
HUB_REGISTRY="hub.cifi.com.cn"
CI_PIPELINE_ID="${CI_PIPELINE_ID:-local_${TIMESTAMP}}"
ARTIFACTS_IMAGE="${HUB_REGISTRY}/szcs_chery/${PROJECT_NAME}:${CI_PIPELINE_ID}_${ENV}"

# Docker 容器构建项目（精简，去除冗余换行，保留核心构建逻辑）
echo "============== STARTING DOCKER BUILD CONTAINER ================"
docker run --rm --name $CONTAINER_NAME \
  -v "$(pwd)":/app \
  -v pnpm-store:/home/node/.pnpm-store \
  -w /app \
  -e PNPM_REGISTRY=https://registry.npmmirror.com \
  node:20 \
  bash -c "npm install -g pnpm@latest && \
    if [ -f pnpm-lock.yaml ]; then pnpm install --frozen-lockfile --prefer-offline; else pnpm install --registry=https://registry.npmmirror.com --prefer-offline; fi && \
    pnpm build:${ENV} && \
    tar -czvf /app/$ARCHIVE_NAME -C /app/$DIST_DIR ."
echo "============== DOCKER BUILD COMPLETED ================"


if [[ $ENV == 'test' || $ENV == 'dev' ]]; then
    echo "============== DEPLOYING TO TEST ENV (UPDATE DEPLOYMENT=internal-ctl-mng-front) ================"
    docker build -t "$ARTIFACTS_IMAGE" -f ./platform-starter/Dockerfile_test --build-arg ENV=${ENV} --build-arg ARCHIVE_NAME=${ARCHIVE_NAME} .
    docker login -uadmin -p'2019CIFI@it' hub.cifi.com.cn
    docker push "$ARTIFACTS_IMAGE"
    docker rmi -f "$ARTIFACTS_IMAGE" >/dev/null 2>&1 || true
    kubectl --namespace=chery patch deployment/internal-ctl-mng-front \
    -p '{"spec":{"template":{"spec":{"containers":[{"name":"container-0","image":"'$ARTIFACTS_IMAGE'"}]}}}}'

    echo "============== TEST ENV DEPLOY SUCCESS: $ARTIFACTS_IMAGE ================"

elif [[ $ENV == 'uat' ]]; then
    # uat环境：精简镜像构建，去除冗余注释
    echo "============== BUILDING DOCKER IMAGE FOR UAT ================"
    docker build -t swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP} -f ./platform-starter/Dockerfile --build-arg ENV=${ENV} .
    docker login -u cn-east-4@HPUAHHBGP9LNAIVXH84J -p 35ca7107773f336afd4b6acb77dc5eefca0396f792265987cd0d2dfeb65ff7fb swr.cn-east-4.myhuaweicloud.com
    docker push swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP}
    docker rmi -f swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP}
    echo "============== UAT DEPLOYMENT SUCCESSFUL: swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}:${TIMESTAMP} ================"

elif [[ $ENV == 'prod' ]]; then
    echo "============== BUILDING DOCKER IMAGE FOR PROD ================"
    docker build -t swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP} -f ./platform-starter/Dockerfile --build-arg ENV=${ENV} .
    docker login -u cn-east-4@HPUAHHBGP9LNAIVXH84J -p 35ca7107773f336afd4b6acb77dc5eefca0396f792265987cd0d2dfeb65ff7fb swr.cn-east-4.myhuaweicloud.com
    docker push swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP}
    docker rmi -f swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP}
    echo "============== PROD DEPLOYMENT SUCCESSFUL: swr.cn-east-4.myhuaweicloud.com/internal/${PROJECT_NAME}-$ENV:${TIMESTAMP} ================"
fi


echo "============== DEPLOYMENT SUCCESSFUL | BUILD FINISHED ================"