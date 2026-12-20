# TimeFlow 隐私与数据说明（PRIVACY）

> 适用版本：TimeFlow 1.1.x ｜ 生效日期：2026-12-20
> 一句话：**TimeFlow 不收集、不上传、不共享任何用户数据；它没有账号系统，也没有服务器。**

## 1. TimeFlow 不做什么

- 不要求注册、登录，不收集手机号、邮箱、姓名。
- 不做行为统计、埋点、崩溃上报，不含广告 SDK 或推荐算法。
- 不加载任何第三方运行时资源（无 CDN、无外部字体、无第三方脚本、无统计像素）。
- 不向任何服务器上传你的任务、日程、专注记录、设置或输入内容。

TimeFlow 源码全部在本仓库，可逐行审计。

## 2. 数据存在哪里

| 形态 | 存储位置 | 说明 |
| --- | --- | --- |
| 网页版 / PWA | 当前浏览器的 **IndexedDB**（库名 `timeflow`，为主存储）与 **localStorage**（键 `timeflow_v2` / `timeflow_v2_meta`，兼容镜像） | 同源隔离，只有当前站点能读 |
| 桌面版（Windows） | `%APPDATA%\TimeFlow\` 下的浏览器配置文件 + `%APPDATA%\TimeFlow\snapshots\timeflow-*.json`（自动快照，保留最近 20 份） | 仅当前 Windows 账户可读 |
| 导出的备份文件 | 你选择保存的位置 | JSON 或加密 JSON |

### 关于存储安全，如实说明

- **以上数据都是明文存储，没有做本地加密。** 它的安全边界是：操作系统账户隔离 + 浏览器同源策略。能登录你这台电脑并用你的账户打开浏览器/桌面版的人，就能看到这些数据。
- 因此：共用电脑请使用系统账户隔离；需要带走或放到网盘/聊天记录时，请使用「**导出加密备份**」（AES-256-GCM + PBKDF2-SHA256 15 万次，密码仅在你的设备上参与运算、不会被保存，忘记密码无法恢复）。
- 清除浏览器站点数据、使用无痕窗口、更换设备或重装系统会丢失本地数据。建议定期导出备份。
- iOS Safari 的 ITP 策略可能在长时间（约 7 天）未访问后清除站点数据。把网页版「添加到主屏幕」并定期导出备份可降低风险。
- 卸载桌面版**不会**自动删除 `%APPDATA%\TimeFlow` 里的数据；需要彻底清除时请手动删除该目录。

## 3. 网络行为清单（TimeFlow 唯一的对外请求）

| 场景 | 是否发起网络请求 | 说明 |
| --- | --- | --- |
| 网页版由静态托管（GitHub Pages / Cloudflare Pages / 你的自建服务器等）提供 | 有，仅同源请求 | 加载页面自身及 `manifest.webmanifest`、图标等静态文件；**托管平台会按惯例记录访问日志**（IP、时间、User-Agent 等），该日志由平台产生并受其隐私政策约束，TimeFlow 无法读取也无法控制。 |
| 网页版 Service Worker 更新缓存 | 有，仅同源 `GET` | 先返回缓存保证离线首屏，同时在后台请求同源页面/资源来更新缓存（stale-while-revalidate），不携带任何你的数据。 |
| 网页版直接打开 `index.html`（`file://`） | 无 | 不注册 Service Worker，不发任何请求。 |
| 桌面版 | 无 | 只加载本地文件；**不含**自动更新器（`electron-updater`），不发起任何网络请求；点外部链接会用系统浏览器打开，由你的浏览器访问目标网站。 |
| 导出 / 导入 / 加密备份 | 无 | 全部在本机浏览器/桌面端完成，文件只写到你自己选的目录。 |

**页面层强制零外联**：`index.html` 内置 CSP：

```
default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; media-src 'none';
worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'
```

`connect-src 'none'` 意味着页面脚本无法发起 `fetch` / `XMLHttpRequest` / `WebSocket` 等任何外联请求；任何试图加载外部脚本、图片、字体、样式的行为也会被 CSP 拦截。你在浏览器 DevTools 的 Console 里会看到 CSP 违规报错（如果有的话），正常使用应为 **0 条**。

## 4. 如何自己验证（约 2 分钟）

1. **页面零外联**：用浏览器打开网页版 → F12 → Network → 勾选 Disable cache 后刷新 → 除同源页面、图标、`sw.js`、manifest 外，不应出现任何第三方域名请求。
2. **CSP 在生效**：Elements 中看到 `<meta http-equiv="Content-Security-Policy" content="default-src 'none' ...">`；Console 里 `securitypolicyviolation` 为 0。
3. **断网可用**：关掉网络后再刷新网页版（PWA/已加载过 SW 的 http 访问）仍能打开并编辑；或直接断网启动桌面版，所有功能可用。
4. **代码审计**：全仓库源码检索 `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `navigator.sendBeacon`, `import(`、`http://`, `https://`，`index.html` 与桌面版主进程中不应出现任何对外请求代码（CSP 字符串与说明性链接除外）。
5. **数据在哪**：网页版 F12 → Application → IndexedDB `timeflow` / Local Storage；桌面版：设置页「桌面版数据 → 打开数据文件夹」（`%APPDATA%\TimeFlow\snapshots`）可看到自动落盘的 JSON 快照，且设置页会显示当前数据的 SHA-256 指纹，可与落盘文件的哈希核对。

## 5. 第三方与开源许可

- TimeFlow 以 MIT 协议开源，完整源码见本仓库。
- TimeFlow 名称与图标为项目标识，修改版分发请遵守仓库内 `LICENSE` 的商标说明，避免与官方版本混淆。
- 桌面版打包内含 Electron 及其依赖，其许可与隐私行为见各依赖项目（Electron 本身不收集用户数据）。

## 6. 变更与联系

- 本说明如随版本更新，会记录在 git 历史与 Release 说明中。
- 隐私相关问题请通过 GitHub Issues 联系；如涉及安全漏洞，请按 `CONTRIBUTING.md` 中的安全披露方式私下联系维护者。
