奇瑞子公司管理前端项目

## 快速上手

- 前端快速上手：https://eilyle7gkem.feishu.cn/wiki/Hqf8wZq8TiRxA8kz2RvcVylln1d

## 项目设置

- node >= 22.3.0

```sh
npm install
```

### 开发

```sh
npm run dev
```

### 打包

```sh
npm run build
```

### 代码规范

1. \*.vue 文件中，script 标签中 lang="ts"，并统一使用setup语法
2. pinia store 文件中，统一使用setup语法
3. 所有代码必须通过`prettier`格式化，没有eslint检查通过的代码不能提交
4. 移除不必要调试代码：
   - console.log
   - debugger
5. 组件规范：
   - 公共组件：位于`src/components`目录下，使用`Cs`开头，例如：`CsInput.vue`
   - 业务组件：位于`src/views/components`目录下，用于页面中的组件复用，例如：`FileUploader.vue`
6. 命名规范
   - 文件名使用首字母大写
   - 页面使用`View`结尾
7. 样式规范：
   - 优先使用`unocss`
   - 页面或组件样式优先定义顶级样式名，避免样式冲突
   - 相同样式，优先定义在`src/styles`目录下，避免重复定义
8. 个人需从`develop`分支创建独立开发分支进行开发：**feat-<功能名>-<姓名>**，通过`git checkout -b feat-<功能名>-<姓名>`创建
9. 每次提交后，需通过`git push origin feat-<功能名>-<姓名>`将代码推送到远程仓库，并通过`Merge Request`提交合并请求
10. 实现UI要注意对移动端、深色模式、多语言的适配
11. 不要给组件指定颜色（背景色、文字色等），如果需要，请检查深色模式是否兼容
12. 公用方法请封装好后放在`src/utils`目录下
13. 目录结构：{`模块`}/{`业务点`, 比如计划、任务、报告等}/{`页面`，比如Form.vue，Detail.vue，List.vue等}
14. 路由里不使用camelCase命名，使用kebab-case线命名，例如：`/kcp-form/:type/:id`
15. 父子路由要在path去体现父子关系，例如： `/basic/sod` = 父路由，`/basic/sod/form/:type/:id` = 子路由

## 部署

在平台项目执行gitlab ci部署时会这样操作：

1. 进入项目
2. 安装依赖：`npm install`
3. 打包：`npm run build:$env` （$env为环境变量，值为`dev`、`test`、`uat`、`prod`）
4. 然后由docker制作镜像，并部署上传到对应环境的服务器

   [可以参看平台项目的`.gitlab-ci.yml`、`./devops/***`文件]
