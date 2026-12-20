# 参与贡献（CONTRIBUTING）

感谢愿意帮 TimeFlow 变得更好。这是一个**个人维护**的本地优先工具，为了让项目能长期活下去，先把边界与规则说清楚。

## 一、维护边界（先说清楚，避免期望落空）

**欢迎的贡献**

- 🐞 **Bug 修复**：功能坏了、数据异常、兼容性问题（附复现步骤 / 截图 / 版本号）。
- 📝 **文档改进**：错别字、说明不清、隐私验证步骤、使用教程。
- 🧪 **回归用例**：`parseNL` 自然语言解析、存储迁移、导入导出等纯逻辑的用例。
- 🎨 **小改进**：交互细节、可访问性、窄屏适配等小而明确的改动。

**原则上不接受（`Not Planned`）**

- ❌ 云账号 / 云同步 / 服务端 / 多端实时协作
- ❌ 原生移动 App（Android / iOS；PWA 已经覆盖）
- ❌ 插件系统 / 脚本扩展 / 第三方运行时依赖
- ❌ 内置 AI / 在线 LLM / 本地大模型
- ❌ 统计埋点 / 崩溃上报 / 任何形式的遥测
- ❌ 架构级重写（换框架、上构建链、换 UI 库）与大规模功能扩张

这些不是「还没排期」，而是和 TimeFlow 的定位（**可审计、可带走、零账号、不联网**）冲突，除非项目定位本身被公开重新讨论，否则不会合并。先开 Issue 讨论、达成一致再动手，能避免你白写代码。

## 二、提交 Issue

- 用仓库的 Issue 模板；一个 Issue 只讲一件事。
- Bug 请写清：版本号（网页版 / 桌面版）、系统与浏览器、复现步骤、期望结果、实际结果、能否稳定复现、截图或报错文本（注意**不要贴真实的任务/日程内容**，可打码或用演示数据复现）。
- 功能建议请先说明「它解决什么真实问题」，以及是否触碰上面的 `Not Planned` 清单。功能请求的 👍 只作为需求信号，不构成路线图承诺。

## 三、提交 Pull Request

1. 先开 Issue 或认领已有 Issue，避免重复劳动；改动大时先对齐方案。
2. **小步、单一目的**：一个 PR 只做一件事，便于审查与回滚。
3. **DCO 签署**：每个 commit 需要 `Signed-off-by`（`git commit -s` 自动附加），表示你确认该提交是你原创或有权按 MIT 协议贡献：
   ```
   Signed-off-by: Your Name <you@example.com>
   ```
4. 不要提交：`node_modules/`、`dist/`、`dist_*/`、个人备份 JSON、`%APPDATA%` 下的任何用户数据、截图里的真实个人信息。
5. 不要引入第三方运行时脚本、CDN、外部字体；不要放宽 `index.html` 的 CSP 或破坏「零外联」。
6. 修改 `parseNL`（自然语言解析）时请附上新增/修改的用例说明（输入 → 期望的标题 / 日期 / 时间 / 时长 / 标签），并保持旧用例行为不退化。
7. 修改数据层（存储 / 导入 / 迁移）时，请务必说明对**旧数据升级**与**回滚**的影响；数据结构只做向后兼容的新增字段。
8. 在 PR 描述里写清：改了什么、为什么、**你怎么验证的**（命令 / 步骤 / 截图）。监工（维护者）会用自动化回归 + 真实安装实测来验收。

## 四、开发环境

```bash
# 网页版：零依赖，直接用浏览器打开 web/index.html
#   本地起静态服务（Service Worker / IndexedDB 需要 http(s) 或 localhost）：
cd web && python -m http.server 47820
#   然后访问 http://127.0.0.1:47820/index.html

# 桌面版（Windows 10/11 64 位）
cd desktop
npm install
npm start          # 开发运行（Electron）
npm run dist       # 打包 NSIS 安装版 + 便携版 到 dist/
```

- Windows 上如果 `npm start` 立刻退出、没有窗口，检查环境变量里是否设置了 `ELECTRON_RUN_AS_NODE=1`，用 `env -u ELECTRON_RUN_AS_NODE npm start`（PowerShell 下先 `Remove-Item Env:ELECTRON_RUN_AS_NODE`）再运行。
- 桌面版主进程要求：`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`，只经 `preload.js` 的 `contextBridge` 暴露必要能力；不要给渲染进程开 Node。
- 桌面版**不含**自动更新器，不引入任何出站网络请求。

## 五、安全披露

如果发现可能影响用户数据或隐私的问题（例如绕过 CSP 的外联、XSS、数据丢失路径），请**不要公开开 Issue**，改用 GitHub 仓库的 **Security → Report a vulnerability**（私密安全通告）联系维护者；普通 Bug 正常开 Issue 即可。

## 六、行为准则

就事论事、尊重他人、不刷屏、不发广告。维护者会关闭偏离方向的讨论，但不针对个人。

## 七、许可

贡献的代码按仓库 `LICENSE`（MIT）授权；品牌名称与图标的使用限制见 `LICENSE` 末尾的商标说明。
