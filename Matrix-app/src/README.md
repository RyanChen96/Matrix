# 矩阵 Matrix - 下一代桌面设计工具

基于 Tauri + Vue 3 + TypeScript + Fabric.js 构建的现代化设计工具。

## 技术栈

- **框架**: Vue 3 + TypeScript
- **桌面框架**: Tauri 2.x
- **画布引擎**: Fabric.js 6.x
- **状态管理**: Zustand
- **构建工具**: Vite

## 核心功能

- ✅ 画布引擎 - 基于 Fabric.js 的高性能图形渲染
- ✅ 视口控制 - 缩放、平移、旋转
- ✅ 网格系统 - 可配置的网格和参考线
- ✅ 元素类型 - 矩形、圆形、文本、图片
- ✅ 选择系统 - 单选、多选、框选
- ✅ 历史记录 - 撤销/重做功能
- ✅ 文件存储 - .mtrx 格式支持
- ✅ 自动保存 - 定时自动保存
- ✅ 快捷键支持 - 30+ 快捷键绑定
- ✅ Web Worker - 计算密集型任务分离
- ✅ 打包发布 - Windows安装包构建完成

## 项目目录结构

```
Matrix-app/                        # 项目根目录
├── src/                           # 前端源代码
│   ├── entry/                     # 应用入口
│   │   ├── main.ts                # 主程序入口
│   │   └── App.vue                # 根组件
│   ├── core/                      # 核心业务逻辑
│   │   ├── canvas/                # 画布引擎
│   │   │   ├── CanvasEngine.ts    # Fabric.js引擎封装
│   │   │   ├── Viewport.ts        # 视口管理
│   │   │   ├── GridManager.ts     # 网格管理
│   │   │   ├── GuideManager.ts    # 参考线管理
│   │   │   ├── SnapManager.ts     # 对齐吸附
│   │   │   ├── ElementConverter.ts # 元素转换器
│   │   │   └── types.ts           # 类型定义
│   │   ├── elements/              # 元素系统
│   │   │   ├── ElementRegistry.ts # 元素注册中心
│   │   │   ├── RectangleElement.ts # 矩形元素
│   │   │   ├── CircleElement.ts   # 圆形元素
│   │   │   ├── TextElement.ts     # 文本元素
│   │   │   ├── ImageElement.ts    # 图片元素
│   │   │   └── types.ts           # 类型定义
│   │   ├── selection/             # 选择系统
│   │   │   ├── SelectionManager.ts # 选择状态管理
│   │   │   └── types.ts           # 类型定义
│   │   ├── history/               # 历史记录
│   │   │   ├── HistoryManager.ts  # 历史记录管理
│   │   │   └── types.ts           # 类型定义
│   │   ├── storage/               # 文件存储
│   │   │   ├── Serializer.ts      # JSON序列化
│   │   │   ├── FileIO.ts          # 文件读写
│   │   │   ├── AutoSave.ts        # 自动保存
│   │   │   └── types.ts           # 类型定义
│   │   ├── command/               # 命令系统
│   │   │   ├── CommandBus.ts      # 命令总线
│   │   │   ├── AddElementCommand.ts
│   │   │   ├── DeleteElementCommand.ts
│   │   │   ├── UpdateElementCommand.ts
│   │   │   └── types.ts           # 类型定义
│   │   ├── operations/            # 批量操作
│   │   │   └── BatchOperations.ts # 批量操作优化
│   │   ├── document/              # 文档管理
│   │   │   ├── DocumentManager.ts # 文档管理器
│   │   │   └── types.ts           # 类型定义
│   │   ├── event/                 # 事件总线
│   │   │   ├── EventBus.ts        # 事件总线实现
│   │   │   └── types.ts           # 类型定义
│   │   ├── state/                 # 状态同步
│   │   │   └── StateSync.ts       # 状态同步管理
│   │   ├── security/              # 安全模块
│   │   │   └── Security.ts        # 安全管理
│   │   └── workers/               # Web Workers
│   │       ├── geometry.worker.ts # 几何计算
│   │       └── canvas.worker.ts   # 画布计算
│   ├── ui/                        # 用户界面层
│   │   ├── components/            # Vue组件
│   │   │   ├── Canvas/            # 画布组件
│   │   │   ├── MenuBar/           # 菜单栏
│   │   │   ├── ToolBar/           # 工具栏
│   │   │   ├── LayerPanel/        # 图层面板
│   │   │   └── PropertyPanel/     # 属性面板
│   │   ├── composables/           # Vue组合式函数
│   │   │   ├── useCanvas.ts       # 画布状态管理
│   │   │   ├── useSelection.ts    # 选择状态管理
│   │   │   └── useKeyboard.ts     # 快捷键管理
│   │   └── stores/                # Zustand状态管理
│   │       ├── useCanvasStore.ts  # 画布状态
│   │       ├── useDocumentStore.ts # 文档状态
│   │       ├── useSelectionStore.ts # 选择状态
│   │       └── useToolStore.ts    # 工具状态
│   ├── shared/                    # 共享代码
│   │   ├── utils/                 # 工具函数
│   │   │   ├── geometry.ts        # 几何工具
│   │   │   ├── math.ts            # 数学工具
│   │   │   └── validation.ts      # 验证工具
│   │   ├── constants.ts           # 常量定义
│   │   └── types.ts               # 共享类型定义
│   ├── style.css                  # 全局样式
│   └── tauri-apps.d.ts            # Tauri API类型声明
├── src-tauri/                     # Tauri后端
│   ├── src/                       # Rust源代码
│   │   ├── main.rs                # 主程序入口
│   │   └── lib.rs                 # 库入口
│   ├── capabilities/              # 权限配置
│   │   └── default.json           # 默认权限
│   ├── icons/                     # 应用图标
│   ├── Cargo.toml                 # Rust依赖配置
│   ├── Cargo.lock                 # Rust依赖锁定
│   ├── build.rs                   # 构建脚本
│   └── tauri.conf.json            # Tauri配置
├── tests/                         # 测试目录
│   ├── unit/                      # 单元测试
│   │   ├── history/               # 历史记录测试
│   │   ├── selection/             # 选择系统测试
│   │   └── operations/            # 批量操作测试
│   └── integration/               # 集成测试
│       └── CanvasEngine.test.ts   # 画布引擎测试
├── index.html                     # HTML入口
├── package.json                   # 前端依赖配置
├── tsconfig.json                  # TypeScript配置
├── tsconfig.node.json             # TypeScript Node配置
├── vite.config.ts                 # Vite配置
└── pnpm-lock.yaml                 # pnpm依赖锁定
```

## 目录职责说明

### src/
前端源代码根目录，包含Vue应用的所有代码。

#### entry/
应用启动入口，包含main.ts和根组件，负责初始化Vue应用和Tauri集成。

#### core/
核心业务逻辑层，与UI框架无关，可独立测试和复用：

- **canvas**: 画布引擎核心，基于Fabric.js封装，处理渲染和交互
- **elements**: 元素类型定义和渲染逻辑，支持矩形、圆形、文本、图片
- **document**: 文档数据结构和管理，包含页面配置和元素集合
- **selection**: 选择状态管理，支持单选、多选和框选
- **history**: 操作历史记录，支持撤销/重做
- **storage**: 文件读写和序列化，支持.mtrx格式
- **event**: 全局事件总线，解耦模块间通信
- **command**: 命令模式实现，支持可撤销操作
- **operations**: 批量操作优化，提升大量元素操作性能
- **workers**: 后台计算任务，分离几何计算和画布处理
- **state**: 前后端状态同步
- **security**: 安全模块

#### ui/
用户界面层，基于Vue 3：

- **components**: 可视化组件，包括画布、菜单、工具栏、面板
- **composables**: 可复用的组合式函数，管理状态和交互逻辑
- **stores**: 前端状态管理，使用Zustand

#### shared/
跨模块共享代码：

- **utils**: 通用工具函数（数学、几何、验证等）
- **constants**: 全局常量（颜色、尺寸、快捷键等）
- **types**: TypeScript类型定义

### src-tauri/
Tauri后端代码，包含Rust实现的本地功能。

### tests/
测试代码目录，包含单元测试和集成测试。

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl+Z | 撤销 |
| Ctrl+Shift+Z | 重做 |
| Ctrl+S | 保存 |
| Ctrl+A | 全选 |
| Delete | 删除 |
| Ctrl+D | 复制 |
| Ctrl+G | 组合 |
| Ctrl+Shift+G | 取消组合 |
| Ctrl++ | 放大 |
| Ctrl+- | 缩小 |
| 方向键 | 移动元素 |

## 设计原则

1. **低耦合**: core层不依赖UI框架，可独立测试和复用
2. **单向数据流**: 状态变更通过事件或命令驱动
3. **关注点分离**: UI层只负责展示，业务逻辑在core层
4. **可扩展性**: 组件化设计，易于添加新功能和元素类型
5. **性能优先**: 计算密集型任务通过Web Worker异步处理
6. **类型安全**: 全面的TypeScript类型定义

## 快速开始

```bash
# 进入项目目录
cd Matrix-app

# 安装依赖
npm install

# 开发模式（浏览器预览）
npm run dev

# Tauri开发模式（桌面应用）
npm run tauri dev

# 构建生产版本
npm run build
npm run tauri build
```

## 文件格式

项目使用 `.mtrx` 格式存储设计文件，基于JSON格式，预留Protocol Buffers支持。

---

*矩阵 Matrix - 下一代桌面设计工具*
