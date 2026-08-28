# 项目上下文

## 技术栈

- **核心**: Vite 7, TypeScript, Express
- **UI**: Tailwind CSS

## 目录结构

```
├── scripts/            # 构建与启动脚本
│   ├── build.sh        # 构建脚本
│   ├── dev.sh          # 开发环境启动脚本
│   ├── prepare.sh      # 预处理脚本
│   └── start.sh        # 生产环境启动脚本
├── electron/           # Electron 桌面端主进程
│   └── main.cjs        # 主进程入口（加载 dist/index.html）
├── .github/workflows/  # GitHub Actions CI
│   └── build-windows.yml # Windows EXE 打包工作流
├── server/             # 服务端逻辑
│   ├── routes/         # API 路由
│   ├── server.ts       # Express 服务入口
│   └── vite.ts         # Vite 中间件集成
├── src/                # 前端源码
│   ├── index.css       # 全局样式（深色主题）
│   ├── index.ts        # 客户端入口
│   ├── app.ts          # 应用主逻辑（状态管理、路由）
│   ├── types.ts        # 类型定义
│   ├── storage.ts      # localStorage 持久化
│   ├── utils.ts        # 日期工具函数
│   └── components/     # UI 组件
│       ├── header.ts   # 顶部导航
│       ├── calendar.ts # 日历网格 + 事件列表
│       ├── modal.ts    # 事件编辑弹窗
│       └── stats.ts    # 统计页面
├── index.html          # 入口 HTML
├── package.json        # 项目依赖管理
├── tsconfig.json       # TypeScript 配置
└── vite.config.ts      # Vite 配置
```

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

- 使用 Tailwind CSS 进行样式开发

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、Express `req`/`res`、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。

## 桌面打包（Electron）

本项目支持打包为 Windows 桌面 EXE（通过 GitHub Actions 云端打包，无需本机装工具链）。

### 关键文件

- `electron/main.cjs`：Electron 主进程，创建 BrowserWindow 并加载 `dist/index.html`
- `vite.config.ts`：`base: './'`，保证 Electron 用 `file://` 协议加载时资源路径正确
- `package.json`：
  - `build` 字段是 electron-builder 配置（`appId`、`productName`、`files`、`win.target`、`directories.output=release`）
  - `scripts.dist:win` 用于 Windows 本机打包：先 `vite build` 再 `electron-builder --win nsis`
  - `pnpm.onlyBuiltDependencies: ["electron"]` 允许 pnpm 执行 electron 的 postinstall 下载二进制
- `.github/workflows/build-windows.yml`：windows-latest 运行器，构建前端 + 打包 EXE + 上传 artifact

### 打包流程

1. `vite build` 产出 `dist/`（纯前端，数据用 localStorage，无需后端服务）
2. `electron-builder --win nsis` 将 `dist/` + `electron/main.cjs` 打包成 Windows NSIS 安装包
3. 产物输出到 `release/`（已加入 .gitignore）

### 注意事项

- upload-artifact 的 `if-no-files-found: error` 依赖产物 `release/*.exe`；若打包失败需检查 electron-builder 日志
- 应用数据（localStorage）存在 Electron 的 userData 目录，`appId` 不变则更新后数据保留
- 沙箱为 Linux 环境，无法本地产出 Windows EXE；务必走 GitHub Actions 或 Windows 本机打包
