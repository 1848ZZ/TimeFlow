# TimeFlow · 个人时间管理

一个本地优先的个人时间管理工具：把**日程表**和**工作任务**放进同一个视图，配合专注计时、提醒与复盘统计，管理日常的工作和生活。

数据全部保存在本机（浏览器 `localStorage` / 桌面版用户数据目录），不联网、不需账号、不上传任何内容。

![TimeFlow 界面截图](docs/screenshot.png)

## 下载安装（Windows 10 / 11 64 位）

到 [Releases](../../releases/latest) 页面下载：

| 文件 | 说明 |
| --- | --- |
| `TimeFlow-Setup-1.0.1.exe` | **安装版（推荐）**：双击安装，自动创建桌面和开始菜单快捷方式；可在 Windows「设置 → 应用」里卸载。默认装在 `%LOCALAPPDATA%\Programs\TimeFlow`，不需要管理员权限。 |
| `TimeFlow-Portable-1.0.1.exe` | **便携版**：免安装，双击即用；首次启动自解压约 5～10 秒。可拷到 U 盘或其他电脑。 |

> 安装包未购买商业代码签名证书，Windows 首次运行可能提示「Windows 已保护你的电脑」，点「更多信息 → 仍要运行」即可。

**不想安装桌面版？** 直接用网页版：下载本仓库后双击 `web/启动TimeFlow.bat`（本机起一个静态服务并用浏览器打开），或直接打开 `web/index.html`。也可以把 `web/` 部署到任意静态网站托管（GitHub Pages 等）当在线版使用。

## 功能

- **今日**：当日日程时间线 + 待办任务，一屏看清今天要做什么
- **任务库**：清单、优先级、截止时间、子任务、重复任务（每天 / 每周 / 每月 / 每年 / 自定义间隔）
- **日历**：周视图 / 月视图，新建、编辑、删除日程，拖拽改期，双击快速选择日期
- **智能速记**：自然语言输入（如「明天下午 3 点开会 1 小时 #工作」），自动解析时间、时长和清单
- **提醒**：0 / 5 / 15 / 30 分钟提前量，页面内提醒条 + 提示音 + 系统通知
- **专注**：番茄钟 / 正计时，关联任务，专注记录统计
- **统计**：完成趋势、清单分布、专注时长复盘
- **设置**：深色模式、提醒偏好、数据管理
- **数据管理**：JSON 导出 / 导入（合并或覆盖）、导出 `.ics` 到系统日历 / Google Calendar / Outlook；超过 7 天未备份会提醒
- **响应式**：适配 390px / 360px 窄屏，支持安装为 PWA（离线可用）
- **桌面版**：Electron 封装，原生窗口、单实例运行、系统通知、导出文件「另存为」对话框

## 目录结构

```
.
├── web/                 网页版 / PWA（纯静态，单文件应用）
│   ├── index.html       应用本体（HTML + CSS + JS，无外部依赖）
│   ├── manifest.webmanifest
│   ├── sw.js            Service Worker（离线缓存）
│   ├── icon-192.png / icon-512.png
│   ├── 启动TimeFlow.bat  本机静态服务（127.0.0.1:47820）并打开浏览器
│   └── 使用说明.txt
├── desktop/             Windows 桌面版（Electron）
│   ├── main.js          主进程：窗口、单实例、通知权限、下载另存为
│   ├── package.json     electron-builder 配置（NSIS 安装版 + 便携版）
│   ├── build/icon.ico
│   └── app/             内嵌的应用本体（与 web/ 相同的文件）
├── docs/screenshot.png
├── LICENSE
└── README.md
```

## 从源码运行 / 重新打包

**网页版**：直接用浏览器打开 `web/index.html`，或双击 `web/启动TimeFlow.bat`。

**桌面版**（需要 Node.js 18+）：

```bash
cd desktop
npm install
npm start        # 开发模式运行
npm run dist     # 打包 Windows 安装版 + 便携版，产物在 desktop/dist/
```

国内下载 Electron / NSIS 较慢时，可先设置镜像环境变量：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
```

升级版本号：修改 `desktop/package.json` 的 `version` 后重新 `npm run dist`。

## 数据与隐私

- 所有数据只保存在本机，不会上传到任何服务器。
- 桌面版数据位置：`%APPDATA%\TimeFlow`；卸载程序默认**不删除**数据，彻底清除请手动删除该目录。
- 换电脑 / 备份：软件内「设置 → 备份与恢复 → 导出 JSON」，到新设备「导入备份」。
- 清除浏览器站点数据会清空网页版数据，请先导出备份。

## 已知限制

- 桌面版仅提供 Windows 10 / 11 64 位安装包（源码可在 macOS / Linux 上自行构建）。
- 提醒依赖程序处于运行状态（桌面版关掉窗口即退出，没有后台常驻服务）。
- 系统通知需要首次使用时授权；通过 `file://` 直接打开网页版时部分浏览器会禁用通知，建议用 `启动TimeFlow.bat` 或桌面版。
- 无账号体系与云同步，多设备之间通过 JSON 导入 / 导出迁移。
- 触屏设备不支持日历的 HTML5 拖拽改期。

## 更新记录

- **1.0.1**（2026-12-20）：弹窗里点到空白/标题区域也会自动聚焦标题输入框（避免「点了没光标」）；弹窗打开后焦点多一次兜底；中文输入法组词时按回车不再误触发提交或误加标签；网页版 Service Worker 改为网络优先，避免更新后仍用旧缓存。
- **1.0.0**（2026-12-20）：首个版本（网页/PWA + Windows 桌面版）。

## License

[MIT](LICENSE)
