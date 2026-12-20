// TimeFlow 桌面版预加载脚本：只通过 contextBridge 暴露最小能力（contextIsolation + sandbox）
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('timeflowDesktop', {
  isDesktop: true,
  platform: process.platform,
  saveSnapshot: (json) => ipcRenderer.invoke('tf:snapshot', json),
  openDataDir: () => ipcRenderer.invoke('tf:open-data-dir'),
  getInfo: () => ipcRenderer.invoke('tf:info'),
  setAutoStart: (flag) => ipcRenderer.invoke('tf:set-autostart', flag),
  onRequestSnapshot: (cb) => { ipcRenderer.removeAllListeners('tf:request-snapshot'); ipcRenderer.on('tf:request-snapshot', () => { try { cb(); } catch (e) {} }); },
});
