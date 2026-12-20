// TimeFlow 桌面版主进程（Electron）
const { app, BrowserWindow, Menu, shell, session, nativeTheme } = require('electron');
const path = require('path');

const APP_ID = 'com.timeflow.desktop';
app.setAppUserModelId(APP_ID);

let mainWindow = null;

// 单实例：再次打开时聚焦已有窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
  app.whenReady().then(createWindow);
}

function createWindow() {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 1340,
    height: 880,
    minWidth: 980,
    minHeight: 640,
    title: 'TimeFlow · 个人时间管理',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    backgroundColor: '#f4f6fb',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });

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

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
