# 项目财务管理系统

## 项目简介

项目财务管理系统是一个基于 Vue 3 + Vite + Element Plus 的现代化财务管理平台，支持多角色权限管理、项目全生命周期管理、发票 OCR 识别、银行回单自动匹配等功能。

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI 组件库**: Element Plus
- **样式预处理**: SCSS
- **状态管理**: Pinia
- **路由管理**: Vue Router
- **HTTP 请求**: Axios
- **图表库**: ECharts
- **日期处理**: Day.js

## 功能特性

### 用户角色管理
- **管理员**: 系统全局管理权限
- **项目财务**: 负责具体项目的财务管理
- **总财务**: 管理所有项目财务数据

### 核心功能模块

1. **项目管理**
   - 项目创建、编辑、删除
   - 项目支付进度跟踪
   - 项目预算管理
   - 项目统计分析

2. **发票管理**
   - 发票上传与 OCR 识别
   - 发票验真功能
   - 发票状态管理
   - 发票匹配银行回单

3. **银行回单管理**
   - 银行回单上传
   - 自动匹配项目发票
   - 回单状态跟踪
   - 匹配记录管理

4. **待办事项**
   - 智能任务生成
   - 批量操作处理
   - 任务状态管理
   - 操作日志记录

5. **系统管理**
   - 用户管理
   - 部门管理
   - 邮箱配置
   - 权限设置

6. **个人中心**
   - 个人信息管理
   - 密码修改
   - 系统设置

## 项目结构

```
finance-management-frontend/
├── public/                 # 静态资源
│   ├── favicon.svg        # 网站图标
│   └── logo.png          # 应用Logo
├── src/                   # 源代码
│   ├── api/              # API 接口
│   │   ├── request.js    # 请求配置
│   │   └── mock.js       # 模拟数据
│   ├── assets/           # 资源文件
│   │   └── logo.png
│   ├── components/       # 公共组件
│   │   └── Upload/       # 上传组件
│   ├── layouts/          # 布局组件
│   ├── router/           # 路由配置
│   │   └── index.js
│   ├── stores/           # 状态管理
│   │   ├── user.js       # 用户状态
│   │   ├── projects.js   # 项目状态
│   │   ├── invoices.js   # 发票状态
│   │   ├── bankReceipts.js # 回单状态
│   │   ├── todos.js      # 待办状态
│   │   └── system.js     # 系统状态
│   ├── styles/           # 样式文件
│   │   ├── variables.scss # 变量定义
│   │   ├── mixins.scss   # 混入
│   │   └── global.scss   # 全局样式
│   ├── utils/            # 工具函数
│   │   └── index.js
│   ├── views/            # 页面组件
│   │   ├── login/        # 登录页面
│   │   ├── dashboard/    # 仪表板
│   │   ├── projects/     # 项目管理
│   │   ├── invoices/     # 发票管理
│   │   ├── bankReceipts/ # 银行回单
│   │   ├── todos/        # 待办事项
│   │   ├── system/       # 系统管理
│   │   └── profile/      # 个人中心
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── index.html            # HTML 模板
├── package.json          # 项目配置
├── vite.config.js        # Vite 配置
└── README.md             # 项目说明
```

## 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 启动开发服务器

```bash
npm run dev
# 或
yarn dev
```

### 构建生产版本

```bash
npm run build
# 或
yarn build
```

### 预览生产版本

```bash
npm run preview
# 或
yarn preview
```

## 开发指南

### 代码规范

项目使用 ESLint + Prettier 进行代码格式化，提交前请确保代码通过检查。

### 组件开发规范

1. 使用 Vue 3 Composition API
2. 组件命名使用 PascalCase
3. 文件命名使用 PascalCase
4. 样式使用 SCSS，遵循 BEM 规范

### 状态管理规范

1. 使用 Pinia 进行状态管理
2. Store 按模块划分
3. Action 处理异步操作
4. Mutation 只用于修改状态

### 路由规范

1. 路由配置按模块组织
2. 使用路由懒加载
3. 添加路由守卫进行权限控制

## 演示账号

系统提供以下演示账号：

- **管理员**: admin / admin123
- **项目财务**: project_finance / finance123
- **总财务**: general_finance / finance123

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88

## 许可证

MIT License

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 完成基础功能模块开发
- 支持多角色权限管理
- 集成 OCR 识别功能
- 实现银行回单自动匹配