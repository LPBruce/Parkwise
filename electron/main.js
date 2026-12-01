'use strict';
const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');
// Shader cache is optional; skipping its disk backend avoids concurrent startup locks.
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
// Chromium may initialise GPU caches before the single-instance check completes.
// Isolate session caches per process so a short-lived second launch cannot lock the running instance.
app.setPath('sessionData', path.join(app.getPath('temp'), `parkwise-session-${process.pid}`));

function createWindow() {
  const window = new BrowserWindow({
    width: 1600, height: 1000, minWidth: 920, minHeight: 680, fullscreen: false,
    backgroundColor: '#edf2ef', title: 'Parkwise 停车练习场',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      window.setFullScreen(!window.isFullScreen());
    }
  });
  window.loadFile(path.join(__dirname, '..', 'index.html'));
}
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const window = BrowserWindow.getAllWindows()[0];
    if (window) {
      if (window.isMinimized()) window.restore();
      window.show();
      window.focus();
    }
  });
  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
}
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
