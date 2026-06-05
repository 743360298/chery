# 构建阶段：编译前端代码
FROM node:20-alpine AS builder

# 声明构建参数
ARG ENV
WORKDIR /app

USER root

# 复制依赖文件
COPY package*.json ./
COPY pnpm-lock.yaml ./

# 安装pnpm和依赖（使用国内镜像源）
RUN npm install -g pnpm@latest && \
    pnpm config set registry https://registry.npmmirror.com && \
    if [ -f pnpm-lock.yaml ]; then \
      pnpm install --frozen-lockfile --prefer-offline; \
    else \
      pnpm install --registry=https://registry.npmmirror.com --prefer-offline; \
    fi

COPY . .

# RUN chmod -R 755 /app
RUN chmod -R 755 /app/node_modules

RUN pnpm build:${ENV}

FROM nginx:alpine

ARG ENV

RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime && \
    echo "Asia/Shanghai" > /etc/timezone && \
    apk del tzdata

# 复制Nginx配置
COPY platform-starter/nginx.conf /etc/nginx/nginx.conf
COPY platform-starter/default-${ENV}.conf /etc/nginx/conf.d/default.conf

# 从构建阶段复制产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
    