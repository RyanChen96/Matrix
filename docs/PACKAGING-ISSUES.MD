# 📦 Matrix 打包问题记录

## 一、常见打包问题

### 1. 项目名称包含中文
**问题描述**：Tauri 打包时失败，提示资源文件无法找到
**原因**：Windows 资源编译器不支持中文路径和名称
**解决方案**：
- 修改 `src-tauri/tauri.conf.json` 中的 `"productName"` 为英文
- 修改 `src-tauri/Cargo.toml` 中的 `name` 为英文
- 确保项目路径中不包含中文

### 2. Wix 工具集下载失败
**问题描述**：构建时卡在下载 wix314-binaries.zip
**解决方案**：
- 手动下载：https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip
- 解压到：`C:\Users\<用户名>\.tauri\wix\wix314-binaries`
- 确保包含 `candle.exe`、`light.exe` 等文件

### 3. Rust 构建脚本失败
**问题描述**：`called Result::unwrap() on an Err value: Os { code: 0, kind: Uncategorized }`
**解决方案**：
- 尝试重启电脑
- 检查防病毒软件是否阻止了子进程
- 尝试降级 Rust 版本：`rustup default 1.94.0`

## 二、打包命令参考

### 基础打包
```bash
npm run tauri build
```

### 指定打包类型
```bash
# 只生成 MSI 安装包
npx tauri build --bundles msi

# 只生成可执行文件
npx tauri build --bundles app
```

### 清理缓存
```bash
# 清理 Rust 构建产物
cargo clean

# 清理 Tauri 缓存
rm -rf ~/.tauri/cache

# 清理前端构建产物
rm -rf dist
```

## 三、环境要求

| 组件 | 版本要求 | 说明 |
| :--- | :--- | :--- |
| Node.js | >= 18 | 前端构建环境 |
| Rust | >= 1.70 | Tauri 编译环境 |
| Wix Toolset | 3.14 | Windows MSI 打包 |
| 路径 | 无中文/空格 | 避免编码问题 |

## 四、验证步骤

### 打包前检查清单
- [ ] 项目名称为英文
- [ ] 项目路径无中文/空格
- [ ] Node.js 版本 >= 18
- [ ] Rust 版本 >= 1.70
- [ ] Wix Toolset 已安装

### 打包后验证
1. 检查 `src-tauri/target/release/bundle/msi/` 是否有 MSI 文件
2. 检查安装包大小（通常 30-80MB）
3. 测试安装和运行

---

*最后更新: 2026-04-24*
*维护人: Matrix 开发团队*