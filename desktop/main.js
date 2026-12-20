// TimeFlow 桌面版主进程（Electron）
const { app, BrowserWindow, Menu, Tray, shell, session, Notification, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const APP_ID = 'com.timeflow.desktop';
app.setAppUserModelId(APP_ID);

let mainWindow = null, tray = null, quitting = false, trayHintShown = false;

/* ---------- 状态快照落盘（%APPDATA%\TimeFlow\snapshots） ---------- */
function snapDir(){ return path.join(app.getPath('userData'), 'snapshots'); }
function pad2(n){ return n < 10 ? '0' + n : String(n); }
function sha256(str){ return crypto.createHash('sha256').update(str, 'utf8').digest('hex'); }

function saveSnapshotToDisk(json){
  try {
    if (typeof json !== 'string' || json.length <= 2) return Promise.resolve({ ok: false, error: '无效的状态数据' });
    const dir = snapDir();
    fs.mkdirSync(dir, { recursive: true });
    const d = new Date();
    const stamp = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    const file = 'timeflow-' + stamp + '.json';
    const fp = path.join(dir, file);
    fs.writeFileSync(fp, json, 'utf8');
    /* 按文件名（时间戳）排序，只保留最新 20 份 */
    const all = fs.readdirSync(dir).filter(function(f){ return /^timeflow-\d{8}-\d{6}\.json$/.test(f); }).sort();
    while (all.length > 20) {
      const old = all.shift();
      try { fs.unlinkSync(path.join(dir, old)); } catch (e) {}
    }
    const st = fs.statSync(fp);
    return Promise.resolve({ ok: true, file: file, path: fp, bytes: Buffer.byteLength(json, 'utf8'), sha256: sha256(json), mtime: st.mtimeMs });
  } catch (err) {
    return Promise.resolve({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

/* ---------- IPC（渲染进程通过 preload 的 contextBridge 调用） ---------- */
ipcMain.handle('tf:snapshot', (event, json) => saveSnapshotToDisk(json));

ipcMain.handle('tf:open-data-dir', () => {
  const dir = snapDir();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  shell.openPath(dir);
  return { ok: true, dir: dir };
});

ipcMain.handle('tf:info', () => ({
  version: app.getVersion(),
  userData: app.getPath('userData'),
  snapDir: snapDir(),
  autoStart: app.getLoginItemSettings().openAtLogin,
  platform: process.platform,
}));

ipcMain.handle('tf:set-autostart', (event, flag) => {
  app.setLoginItemSettings({ openAtLogin: !!flag, path: process.execPath, args: [] });
  return { ok: true, autoStart: app.getLoginItemSettings().openAtLogin };
});

/* ---------- 窗口显示 / 托盘 ---------- */
function showWindow(){
  if (!mainWindow) { createWindow(); return; }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function trayMenu(){
  return Menu.buildFromTemplate([
    { label: '打开 TimeFlow', click: () => { showWindow(); } },
    { type: 'separator' },
    {
      label: '开机自启', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => { app.setLoginItemSettings({ openAtLogin: item.checked, path: process.execPath, args: [] }); if (tray) tray.setContextMenu(trayMenu()); },
    },
    { label: '立即备份快照', click: () => { if (mainWindow) mainWindow.webContents.send('tf:request-snapshot'); } },
    { label: '打开数据文件夹', click: () => { try { fs.mkdirSync(snapDir(), { recursive: true }); shell.openPath(snapDir()); } catch (e) {} } },
    { type: 'separator' },
    { label: '退出 TimeFlow', click: () => { quitting = true; app.quit(); } },
  ]);
}

function createTray(){
  const iconPath = app.isPackaged ? path.join(process.resourcesPath, 'icon.ico') : path.join(__dirname, 'build', 'icon.ico');
  tray = new Tray(iconPath);
  tray.setToolTip('TimeFlow · 个人时间管理');
  tray.setContextMenu(trayMenu());
  tray.on('click', showWindow);
  tray.on('double-click', showWindow);
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const iconPath = app.isPackaged ? path.join(process.resourcesPath, 'icon.ico') : path.join(__dirname, 'build', 'icon.ico');

  mainWindow = new BrowserWindow({
    width: 1340,
    height: 880,
    minWidth: 980,
    minHeight: 640,
    title: 'TimeFlow · 个人时间管理',
    icon: iconPath,
    backgroundColor: '#f4f6fb',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false, /* 隐藏到托盘后仍保持提醒定时器全速运行，避免后台节流延迟提醒 */
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });

  // 关闭窗口默认隐藏到系统托盘（进程常驻，提醒照常触发）；只有「退出 TimeFlow」/ 应用退出时才真正关闭
  mainWindow.on('close', (e) => {
    if (quitting) return;
    e.preventDefault();
    mainWindow.hide();
    if (!trayHintShown) {
      trayHintShown = true;
      try {
        if (Notification.isSupported()) {
          new Notification({ title: 'TimeFlow 仍在后台运行', body: '窗口已隐藏到系统托盘，提醒会照常触发；右键托盘图标可退出。', icon: iconPath }).show();
        }
      } catch (err) {}
    }
  });

  // 允许应用内提醒使用系统通知（Windows 通知中心）
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((wc, permission, callback) => {
    callback(permission === 'notifications');
  });
  ses.setPermissionCheckHandler((wc, permission) => permission === 'notifications');

  // 导出 JSON / ICS 时弹出“另存为”对话框
  ses.on('will-download', (event, item) => {
    const name = item.getFilename() || 'timeflow-export';
    item.setSaveDialogOptions({
      title: '保存导出文件',
      defaultPath: path.join(app.getPath('documents'), name),
      filters: [
        { name: 'TimeFlow 导出文件', extensions: ['json', 'ics'] },
        { name: '所有文件', extensions: ['*'] },
      ],
    });
  });

  // 站外链接用默认浏览器打开，不在应用内跳转
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'), { hash: '/today' });
}

app.on('before-quit', () => { quitting = true; });

// 单实例：再次打开时聚焦已有窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showWindow();
  });
  app.whenReady().then(() => {
    try { createTray(); } catch (e) { console.error('tray failed', e && e.message); }
    createWindow();
  });
}

// 窗口被隐藏到托盘时不会触发；即使触发也只有在真正退出（quitting）时才退出，否则交给托盘「退出 TimeFlow」
app.on('window-all-closed', () => {
  if (quitting) app.quit();
});

app.on('activate', () => {
  showWindow();
});
