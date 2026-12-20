# TimeFlow · 个人时间管理

> **中文** ｜ [English](#english)

一个本地优先的个人时间管理工具：把**日程表**和**工作任务**放进同一个视图，配合专注计时、提醒与复盘统计，管理日常的工作和生活。

**定位（v1.1）**：**可审计、可带走、零账号**的四合一（日程 + 任务 + 专注 + 复盘）。
- **可审计**：单文件应用、无外部依赖、无构建步骤；严格 CSP `default-src 'none'`（`connect-src 'none'`），打开开发者工具的网络面板即可验证「零外联」。
- **可带走**：数据存在你自己机器上（网页版 IndexedDB + localStorage 镜像；桌面版用户数据目录），随时导出 **JSON / 加密备份 / 周报 MD·CSV / `.ics`**，换设备、换工具都不被锁定。
- **零账号**：不注册、不登录、不遥测、不联网、不需要任何密钥。
- **提醒可靠**：桌面版默认**关闭窗口只隐藏到系统托盘**，进程常驻，提醒照常触发；可选开机自启。

![TimeFlow 界面截图](docs/screenshot.png)

## 下载安装（Windows 10 / 11 64 位）

到 [Releases](../../releases/latest) 页面下载：

| 文件 | 说明 |
| --- | --- |
| `TimeFlow-Setup-1.1.0.exe` | **安装版（推荐）**：双击安装，自动创建桌面和开始菜单快捷方式；可在 Windows「设置 → 应用」里卸载。默认装在 `%LOCALAPPDATA%\Programs\TimeFlow`，不需要管理员权限。 |
| `TimeFlow-Portable-1.1.0.exe` | **便携版**：免安装，双击即用；首次启动自解压约 5～10 秒。可拷到 U 盘或其他电脑。 |
| `SHA256SUMS.txt` | 两个安装包的 SHA-256 校验值，下载后请核对（见下方「校验下载文件」）。 |

> 安装包未购买商业代码签名证书，Windows 首次运行可能提示「Windows 已保护你的电脑」，点「更多信息 → 仍要运行」即可。

**校验下载文件**（PowerShell，在下载目录执行）：

```powershell
Get-FileHash .\TimeFlow-Setup-1.1.0.exe -Algorithm SHA256
# 与 SHA256SUMS.txt 里对应那一行的 64 位十六进制值逐字比对
```

**不想安装桌面版？** 直接用网页版：下载本仓库后双击 `web/启动TimeFlow.bat`（本机起一个静态服务并用浏览器打开），或直接打开 `web/index.html`。也可以把 `web/` 部署到任意静态网站托管（GitHub Pages 等）当在线版使用。

## 功能

- **今日**：当日日程时间线 + 待办任务，一屏看清今天要做什么
- **任务库**：清单、优先级、截止时间、子任务、重复任务（每天 / 每周 / 每月 / 每年 / 自定义间隔）
- **日历**：周视图 / 月视图，新建、编辑、删除日程，拖拽改期，双击快速选择日期
- **智能速记**：自然语言输入（如「明天下午 3 点开会 1 小时 #工作」），自动解析时间、时长和清单；支持**一次输入多句**（用 `；`、`;` 或换行分隔，如「明天9点开会；后天下午3点交报告；周五上午10点写周报 ~1小时 #工作」），**输入了时间词却没识别出来**时会明确提示
- **命令面板（Ctrl+K）**：一个输入框搜命令、搜任务、搜日程；`↑↓` 选择、`Enter` 打开、`Esc` 关闭，再按 `Ctrl+K` 开关
- **提醒**：0 / 5 / 15 / 30 分钟提前量，页面内提醒条 + 提示音 + 系统通知；桌面版支持托盘常驻，提醒更可靠
- **专注**：番茄钟 / 正计时，关联任务，专注记录统计
- **统计**：本周完成数、专注时长、每日完成任务数 / 每日专注时长、本周洞察、逾期任务复盘（不再展示帮助不大的优先级分布）；支持一键导出 **时间审计周报**（Markdown 归档 / CSV 表格）
- **设置**：深色模式、提醒偏好、数据管理
- **数据管理**
  - **自动持久化**：网页版以 IndexedDB 为主存储、localStorage 为镜像；版本号 `schemaVersion=2`，为后续升级留出迁移空间
  - **自动快照**：清空数据、覆盖导入、重置演示数据前自动留快照（保留最近 5 份），设置页可一键恢复最近快照
  - **导出 / 导入**：JSON 备份（合并或覆盖）、**加密备份**（AES-256-GCM + PBKDF2-SHA256，150,000 次迭代，密码只在本机使用、不保存）、**`.ics` 导入**（VEVENT → 日程，VTODO → 待办；UTC 自动转本地时间）
  - **导出**：`.ics` 日历（可导入系统日历或其他日历应用，纯本地文件）、周报 Markdown / CSV
- **响应式**：适配 390px / 360px 窄屏，支持安装为 PWA（离线可用）
- **桌面版**：Electron 封装，原生窗口、单实例运行、系统通知、导出文件「另存为」对话框；**关闭窗口默认隐藏到系统托盘继续运行**、托盘菜单（打开主界面 / 开机自启 / 立即落盘快照 / 打开数据文件夹 / 退出）、**每次保存自动落盘快照**（保留最近 20 份）、设置页显示**数据指纹（SHA-256）**与数据目录

## 明确不做（Not Planned）

这些方向不是「还没排期」，而是**产品边界之外**，相关 Issue / PR 通常不会接受，详见 [CONTRIBUTING.md](CONTRIBUTING.md)：

- 云同步 / 账号体系 / 多端云备份
- 内置 AI 助手 / 自动排程模型
- 插件系统 / 第三方扩展市场
- 原生 iOS / Android 应用（网页版已适配窄屏并可安装为 PWA）
- 遥测、埋点、崩溃上报、广告
- 架构级重写（换框架、引入构建链与运行时依赖）

## 校验「零外联」

1. 用桌面版或浏览器打开应用，按 `F12` 打开开发者工具，切到 **Network** 面板；
2. 正常使用任意功能（新建任务、切换视图、导出备份、专注计时等）；
3. 观察请求列表：只会出现**本机**资源（网页版的同源静态文件、桌面版的 `file://`），不会有任何发往外部域名的请求；
4. 查看 `web/index.html` 第 6 行的 CSP：`default-src 'none'`、`connect-src 'none'` —— 即使代码想联网，浏览器/Electron 也会直接拦下；
5. 在 Console 执行 `document.querySelector('meta[http-equiv="Content-Security-Policy"]').content` 可复核完整策略。

## 目录结构

```
.
├── web/                 网页版 / PWA（纯静态，单文件应用）
│   ├── index.html       应用本体（HTML + CSS + JS，无外部依赖）
│   ├── manifest.webmanifest
│   ├── sw.js            Service Worker（stale-while-revalidate 离线缓存）
│   ├── icon-192.png / icon-512.png
│   ├── 启动TimeFlow.bat  本机静态服务（127.0.0.1:47820）并打开浏览器
│   └── 使用说明.txt
├── desktop/             Windows 桌面版（Electron）
│   ├── main.js          主进程：窗口、托盘、单实例、通知权限、下载另存为、自动落盘快照
│   ├── preload.js       预加载脚本：仅通过 contextBridge 暴露最小桌面能力
│   ├── package.json     electron-builder 配置（NSIS 安装版 + 便携版）
│   ├── build/icon.ico
│   └── app/             内嵌的应用本体（与 web/ 相同的文件）
├── docs/screenshot.png
├── PRIVACY.md           隐私说明（数据存在哪、网络行为清单、5 步自查法）
├── CONTRIBUTING.md      贡献指南（维护边界、Not Planned、Issue / PR 规范）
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
npx electron . --remote-debugging-port=9350 --user-data-dir=../.devprofile   # 可选：隔离数据目录调试
npm run dist     # 打包 Windows 安装版 + 便携版，产物在 desktop/dist/
```

国内下载 Electron / NSIS 较慢时，可先设置镜像环境变量：

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
```

升级版本号：修改 `desktop/package.json` 的 `version` 后重新 `npm run dist`。

> 在 Windows 的某些终端 / IDE 集成终端里，如果 `npm` 或 `npx` 报 `ELECTRON_RUN_AS_NODE` 相关错误，请先清除该环境变量（例如 PowerShell：`Remove-Item Env:ELECTRON_RUN_AS_NODE`；bash：`unset ELECTRON_RUN_AS_NODE`）再执行。

## 数据与隐私

详见 [PRIVACY.md](PRIVACY.md)。要点：

- 所有数据只保存在本机，不会上传到任何服务器；没有账号、没有遥测。
- 桌面版数据位置：`%APPDATA%\TimeFlow`（`snapshots/` 子目录为自动落盘快照）；关闭窗口不会退出程序，请从托盘菜单选择「退出」。卸载程序默认**不删除**数据，彻底清除请手动删除该目录。
- 网页版数据位置：浏览器的 IndexedDB（`timeflow`）为主存储 + localStorage 镜像；清除浏览器站点数据会清空数据，请先导出备份。
- 换电脑 / 备份：软件内「设置 → 备份与恢复 → 导出 JSON 备份」或「导出加密备份（密码保护）」，到新设备「导入备份」。
- 明文如实说明：除「加密备份」外，本机数据以明文保存在你的用户目录 / 浏览器配置中，请依赖操作系统账号与磁盘加密保护。

## 已知限制

- 桌面版仅提供 Windows 10 / 11 64 位安装包（源码可在 macOS / Linux 上自行构建）；安装包无代码签名，首次运行需按提示放行。
- 提醒依赖程序处于运行状态：桌面版请保持托盘常驻（关闭窗口不会退出）；网页版需保持页面打开，浏览器休眠或关闭标签页后无法提醒。
- 系统通知需要首次使用时授权；通过 `file://` 直接打开网页版时部分浏览器会禁用通知，建议用 `启动TimeFlow.bat` 或桌面版。
- 无账号体系与云同步，多设备之间通过 JSON / 加密备份导入导出迁移。
- 触屏设备不支持日历的 HTML5 拖拽改期。
- `.ics` 导入仅支持 `VEVENT`（日程）与 `VTODO`（待办）；不处理重复规则（`RRULE`）、提醒（`VALARM`）与参与人；全天日程按单日 00:00–23:59 处理。
- 桌面版不内置自动更新器（发布新版本后需手动下载安装包覆盖安装，数据保留）。

## 更新记录

- **1.1.0**（2026-12-20）「可信版本」：
  - **提醒可靠**：桌面版关闭窗口默认隐藏到系统托盘继续运行；托盘菜单支持打开主界面 / 开机自启 / 立即落盘快照 / 打开数据文件夹 / 退出；设置页新增「桌面版数据」卡片（数据指纹 SHA-256、最近快照、一键落盘）。
  - **数据不丢**：存储升级为 IndexedDB 主存储 + localStorage 镜像（`schemaVersion=2`）；清空 / 覆盖导入 / 重置演示数据前自动快照（保留最近 5 份），设置页可一键恢复；每次保存自动落盘快照到 `%APPDATA%\TimeFlow\snapshots\`（保留最近 20 份）；超过 4MB 时提示容量。
  - **可带走**：新增**加密备份**导出 / 导入（AES-256-GCM + PBKDF2-SHA256）、**`.ics` 日历导入**（VEVENT / VTODO，UTC 转本地、全天、地点备注、到期日）、导出 `.ics` 文案去服务商化。
  - **可审计**：严格 CSP（`default-src 'none'`、`connect-src 'none'`）；Service Worker 改为 stale-while-revalidate（先出缓存、后台更新，离线可用且更新更及时）；新增 [PRIVACY.md](PRIVACY.md)、[CONTRIBUTING.md](CONTRIBUTING.md) 与发布包 `SHA256SUMS.txt`。
  - **更聚焦**：统计页移除优先级分布，新增**时间审计周报**（Markdown / CSV）导出。
  - **更快**：新增 **Ctrl+K 命令面板**（命令 / 任务 / 日程全局搜索）；智能速记支持多句一次添加，未识别时间时给出提示。
  - **更清爽**：移除「超过 7 天未备份」的焦虑提醒与导航红点，改由自动快照承担。
- **1.0.1**（2026-12-20）：弹窗里点到空白/标题区域也会自动聚焦标题输入框（避免「点了没光标」）；弹窗打开后焦点多一次兜底；中文输入法组词时按回车不再误触发提交或误加标签；网页版 Service Worker 改为网络优先，避免更新后仍用旧缓存。
- **1.0.0**（2026-12-20）：首个版本（网页/PWA + Windows 桌面版）。

## License

[MIT](LICENSE) © 2026 1848ZZ。TimeFlow 名称与图标仅用于标识本项目，详见 [LICENSE](LICENSE) 末尾的商标说明。

---

<a id="english"></a>

## English

**TimeFlow** is a local-first personal time manager that puts your calendar and your tasks on one screen, with focus timer, reminders and weekly review. **Auditable, portable, zero-account** — that is the whole product.

- **Auditable**: one static HTML file, no external dependencies, no build step, strict CSP `default-src 'none'` (`connect-src 'none'`). Open DevTools → Network and confirm: no third-party request is ever made.
- **Portable**: your data lives on your own machine (IndexedDB + localStorage mirror in the web app; `%APPDATA%\TimeFlow` in the desktop app). Export plain JSON, **password-encrypted backups** (AES-256-GCM + PBKDF2-SHA256), weekly audit reports (Markdown / CSV) or `.ics` files at any time. No lock-in.
- **Zero-account**: no sign-up, no login, no telemetry, no network, no API keys.
- **Reliable reminders**: on desktop, closing the window hides the app to the system tray instead of quitting, so reminders keep firing; optional launch at login.

### Download (Windows 10 / 11 x64)

From the [Releases](../../releases/latest) page:

| Asset | Notes |
| --- | --- |
| `TimeFlow-Setup-1.1.0.exe` | Installer (recommended). Per-user install, no admin rights required. |
| `TimeFlow-Portable-1.1.0.exe` | Portable single executable (self-extracts on first launch). |
| `SHA256SUMS.txt` | SHA-256 checksums for both installers — verify with `Get-FileHash .\TimeFlow-Setup-1.1.0.exe -Algorithm SHA256` in PowerShell. |

The installers are **not code-signed**; Windows SmartScreen may warn on first run — choose "More info → Run anyway". You can also run the web app directly: open `web/index.html` or double-click `web/启动TimeFlow.bat` (a tiny local static server on `127.0.0.1:47820`), or host `web/` on any static host.

### Highlights in 1.1.0

- Desktop: tray-resident by default, tray menu (open, launch at login, snapshot now, open data folder, quit), automatic on-disk snapshots on every save (last 20 kept), data fingerprint (SHA-256) shown in Settings.
- Storage: IndexedDB as primary store with localStorage mirror; automatic snapshots before destructive actions (clear / overwrite import / reset demo data), one-click restore; `schemaVersion: 2`.
- Backup: password-encrypted export/import; `.ics` import (VEVENT → events, VTODO → tasks, UTC → local time, all-day events, location & notes); `.ics` export kept as plain local file.
- Focus: statistics trimmed to what drives decisions (KPIs, daily completed tasks, daily focus minutes, weekly insights, overdue review); weekly audit report export as Markdown or CSV.
- Speed: `Ctrl+K` command palette (commands, tasks, events); quick-add accepts several sentences separated by `;` / `；` / newline and warns when a time expression was not recognised.
- Trust: strict CSP, stale-while-revalidate service worker, [PRIVACY.md](PRIVACY.md) (what is stored where, network behaviour checklist, 5-step self-audit), [CONTRIBUTING.md](CONTRIBUTING.md) and a short Not Planned list.

### Not planned

Cloud sync / accounts, built-in AI, plugin systems, native iOS/Android apps, telemetry or ads, and architecture-level rewrites (new framework, bundler or runtime dependencies). See [CONTRIBUTING.md](CONTRIBUTING.md).

### Build from source

- Web: open `web/index.html` directly, or run `web/启动TimeFlow.bat`.
- Desktop (Node.js 18+): `cd desktop && npm install && npm start`; `npm run dist` builds the NSIS installer and portable exe into `desktop/dist/`.

### Privacy & license

Everything stays on your device; see [PRIVACY.md](PRIVACY.md). Licensed under the [MIT License](LICENSE) © 2026 1848ZZ. The TimeFlow name and icon identify this project only.
