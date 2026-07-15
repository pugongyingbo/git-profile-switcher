# Git Profile Switcher

一个可视化 Git 多账号切换工具，支持一键切换全局账号、项目级绑定、SSH Key 管理。

## 功能特性

- **多账号管理**：添加、编辑、删除多个 Git 账号
- **一键切换**：快速切换全局 Git 配置（user.name / user.email）
- **项目绑定**：将特定项目绑定到指定账号（基于 git includeIf 机制）
- **SSH Key 扫描**：自动检测 `~/.ssh/` 目录下的 SSH 密钥
- **可视化界面**：现代化 UI，支持颜色标签区分账号

## 技术栈

- **后端**：Tauri 2 + Rust
- **前端**：React 18 + TypeScript + Tailwind CSS
- **构建**：Vite

## 安装

### 前置要求

- Node.js 18+（推荐使用 nvm）
- Rust 1.60+
- pnpm 或 npm

### 安装步骤

```bash
# 克隆项目
git clone git@github.com:pugongyingbo/git-profile-switcher.git
cd git-profile-switcher

# 安装前端依赖
npm install

# 启动开发模式
cargo tauri dev
```

### 构建发布版

```bash
# 构建 macOS 应用
cargo tauri build

# 构建产物位于 src-tauri/target/release/bundle/
```

## 使用说明

### 1. 添加账号

点击界面右上角「+ 添加账号」按钮，填写：

- **显示名称**：如 "Personal GitHub"
- **Git 用户名**：如 "zhangsan"
- **Git 邮箱**：如 "zhangsan@gmail.com"
- **SSH Key 路径**（可选）：如 `~/.ssh/id_rsa_github`
- **标签颜色**：选择颜色便于区分

### 2. 切换账号

在账号列表中点击「切换」按钮，即可将该账号设为全局默认。

### 3. 项目绑定

在命令行中进入项目目录，使用 `git-profile bind` 命令将当前项目绑定到指定账号。

绑定后，该项目下的所有 Git 操作将自动使用绑定的账号配置。

### 4. 查看状态

底部状态栏显示当前全局使用的账号信息。

## 命令行工具

项目同时提供 CLI 工具 `git-profile`，用于快速切换：

```bash
# 查看当前状态
git-profile

# 添加账号
git-profile add

# 切换全局账号
git-profile switch

# 绑定当前项目
git-profile bind

# 解除项目绑定
git-profile unbind

# 列出所有账号
git-profile list

# 删除账号
git-profile remove
```

## 配置文件

### 账号配置

配置文件位于 `~/.config/git-profile-switcher/profiles.json`：

```json
[
  {
    "id": "abc123",
    "label": "Personal GitHub",
    "name": "zhangsan",
    "email": "zhangsan@gmail.com",
    "sshKey": "~/.ssh/id_rsa_github",
    "color": "blue",
    "createdAt": 1699000000
  }
]
```

### 项目绑定

绑定配置位于 `~/.config/git-profile-switcher/bindings.json`：

```json
[
  {
    "projectDir": "/Users/username/projects/my-app",
    "profileId": "abc123",
    "label": "My App"
  }
]
```

### Git 配置

工具会自动在 `~/.gitconfig` 中添加 includeIf 配置：

```ini
# >> git-profile >>
[includeIf "gitdir:/Users/username/projects/my-app/"]
    name = git-profile-abc123
    user.name = zhangsan
    user.email = zhangsan@gmail.com
# << git-profile <<
```

## 开发指南

### 项目结构

```
git-profile-switcher/
├── src-tauri/                # Rust 后端
│   ├── src/
│   │   ├── git/              # Git 配置读写
│   │   ├── ssh/              # SSH Key 扫描
│   │   └── commands/         # Tauri 命令
│   ├── Cargo.toml
│   └── tauri.conf.json
├── src/                      # React 前端
│   ├── components/           # UI 组件
│   │   ├── ProfileList.tsx   # 账号列表
│   │   ├── ProfileCard.tsx   # 账号卡片
│   │   ├── ProfileForm.tsx   # 添加/编辑表单
│   │   ├── ProjectList.tsx   # 项目绑定列表
│   │   └── StatusBar.tsx     # 状态栏
│   ├── hooks/                # React Hooks
│   ├── types/                # TypeScript 类型
│   └── styles/               # 样式文件
├── package.json
└── vite.config.ts
```

### 开发命令

```bash
# 启动开发服务器（前端热重载）
npm run dev

# 启动 Tauri 开发模式（包含 Rust 编译）
cargo tauri dev

# 构建前端
npm run build

# 构建完整应用
cargo tauri build
```

### 添加新功能

1. **Rust 后端**：在 `src-tauri/src/commands/` 中添加新的 Tauri 命令
2. **React 前端**：在 `src/components/` 中添加或修改 UI 组件
3. **类型定义**：在 `src/types/index.ts` 中添加 TypeScript 接口
4. **注册命令**：在 `src-tauri/src/lib.rs` 的 `invoke_handler` 中注册新命令

## 常见问题

### Q: 如何切换回默认账号？

在界面中选择默认账号，点击「切换」按钮即可。

### Q: 绑定项目后如何解除？

使用命令行 `git-profile unbind` 或在界面的项目列表中移除绑定。

### Q: SSH Key 如何配置？

1. 生成 SSH Key：`ssh-keygen -t ed25519 -C "your@email.com"`
2. 将公钥添加到 Git 服务（GitHub/GitLab）
3. 在添加账号时填写私钥路径

### Q: 支持哪些操作系统？

目前支持 macOS，后续将支持 Windows 和 Linux。

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License
