# 矩阵 Matrix - 源代码目录结构

## 目录组织说明

```
src/                              # 前端源代码根目录
├── entry/                        # 应用入口（启动相关）
│   └── main.ts                   # 主程序入口
│   └── App.vue                   # 根组件
│
├── core/                         # 核心业务逻辑（与UI无关）
│   ├── canvas/                   # 画布引擎
│   ├── elements/                 # 元素系统（矩形、圆形、文本、图片）
│   ├── document/                 # 文档管理
│   ├── selection/                # 选择系统
│   ├── history/                  # 历史记录（撤销/重做）
│   ├── storage/                  # 文件存储
│   ├── event/                    # 事件总线
│   ├── command/                  # 命令系统
│   ├── state/                    # 状态同步
│   ├── security/                 # 安全模块
│   └── workers/                  # Web Workers
│
├── ui/                           # 用户界面层
│   ├── components/               # Vue组件
│   │   ├── Canvas/               # 画布组件
│   │   ├── MenuBar/              # 菜单栏
│   │   ├── ToolBar/              # 工具栏
│   │   ├── LayerPanel/           # 图层面板
│   │   └── PropertyPanel/        # 属性面板
│   ├── composables/              # Vue组合式函数
│   └── stores/                   # Zustand状态管理
│
├── shared/                       # 共享代码
│   ├── utils/                    # 工具函数
│   ├── constants.ts              # 常量定义
│   └── types.ts                  # 共享类型定义
│
├── plugins/                      # 插件目录
│
├── types/                        # 全局类型定义
│
├── style.css                     # 全局样式
└── tauri-apps.d.ts               # Tauri API类型声明
```

## 目录职责说明

### entry/
应用启动入口，包含main.ts和根组件，负责初始化Vue应用。

### core/
核心业务逻辑层，与UI框架无关，可复用：
- **canvas**: 画布引擎核心，基于Fabric.js封装
- **elements**: 元素类型定义和渲染逻辑
- **document**: 文档数据结构和管理
- **selection**: 选择状态管理
- **history**: 操作历史记录
- **storage**: 文件读写和序列化
- **event**: 全局事件总线
- **command**: 命令模式实现
- **state**: 前后端状态同步
- **workers**: 后台计算任务

### ui/
用户界面层，基于Vue 3：
- **components**: 可视化组件
- **composables**: 可复用的组合式函数
- **stores**: 前端状态管理

### shared/
跨模块共享代码：
- **utils**: 通用工具函数（数学、几何、验证等）
- **constants**: 全局常量
- **types**: TypeScript类型定义

### plugins/
第三方插件集成（如图标库、拖拽库等）

### types/
全局TypeScript类型声明

## 设计原则

1. **低耦合**: core层不依赖UI框架，可独立测试和复用
2. **单向数据流**: 状态变更通过事件或命令驱动
3. **关注点分离**: UI层只负责展示，业务逻辑在core层
4. **可扩展性**: 组件化设计，易于添加新功能