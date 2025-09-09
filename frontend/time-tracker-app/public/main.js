const { app, BrowserWindow, ipcMain, systemPreferences, screen, desktopCapturer } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const isDev = require('electron-is-dev');
const fs = require('fs');
const os = require('os');

let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    titleBarStyle: 'hiddenInset',
    show: false
  });

  // Load the app
  const startUrl = isDev 
    ? 'http://localhost:3004' 
    : `file://${path.join(__dirname, '../build/index.html')}`;
  
  mainWindow.loadURL(startUrl);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App event listeners
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers for screenshot functionality
ipcMain.handle('check-screen-permissions', async () => {
  try {
    // For screen recording, we need to check if we can access screen sources
    if (process.platform === 'darwin') {
      try {
        const sources = await desktopCapturer.getSources({
          types: ['screen'],
          thumbnailSize: { width: 1, height: 1 }
        });
        return sources.length > 0;
      } catch (error) {
        return false;
      }
    }
    return true; // Assume true for other platforms
  } catch (error) {
    console.error('Error checking screen permissions:', error);
    return false;
  }
});

ipcMain.handle('request-screen-permissions', async () => {
  try {
    if (process.platform === 'darwin') {
      // On macOS, we can't programmatically request screen recording permission
      // The user needs to manually grant it in System Preferences
      // We'll try to access screen capture which will trigger the system prompt
      try {
        const sources = await desktopCapturer.getSources({
          types: ['screen'],
          thumbnailSize: { width: 1, height: 1 }
        });
        return sources.length > 0;
      } catch (error) {
        // If this fails, the user needs to manually grant permission
        return false;
      }
    }
    return true;
  } catch (error) {
    console.error('Error requesting screen permissions:', error);
    return false;
  }
});

ipcMain.handle('take-screenshot', async () => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: {
        width: 1920,
        height: 1080
      }
    });

    if (sources.length === 0) {
      throw new Error('No screen sources available');
    }

    // Get the primary screen
    const primarySource = sources[0];
    const screenshotData = primarySource.thumbnail.toPNG();
    
    // Convert to base64
    const base64Data = screenshotData.toString('base64');
    
    return {
      success: true,
      data: base64Data,
      timestamp: Date.now(),
      hasPermission: true
    };
  } catch (error) {
    console.error('Error taking screenshot:', error);
    return {
      success: false,
      error: error.message,
      hasPermission: false
    };
  }
});

ipcMain.handle('get-system-info', async () => {
  try {
    return {
      platform: process.platform,
      hostname: os.hostname(),
      user: os.userInfo().username,
      osVersion: os.release(),
      hwid: require('crypto').createHash('md5').update(os.hostname() + os.userInfo().username).digest('hex')
    };
  } catch (error) {
    console.error('Error getting system info:', error);
    return null;
  }
});

// Auto-updater configuration
if (!isDev) {
  // Configure auto-updater
  autoUpdater.checkForUpdatesAndNotify();
  
  // Auto-updater events
  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for update...');
  });
  
  autoUpdater.on('update-available', (info) => {
    console.log('Update available.');
  });
  
  autoUpdater.on('update-not-available', (info) => {
    console.log('Update not available.');
  });
  
  autoUpdater.on('error', (err) => {
    console.log('Error in auto-updater. ' + err);
  });
  
  autoUpdater.on('download-progress', (progressObj) => {
    let log_message = "Download speed: " + progressObj.bytesPerSecond;
    log_message = log_message + ' - Downloaded ' + progressObj.percent + '%';
    log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
    console.log(log_message);
  });
  
  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded');
    autoUpdater.quitAndInstall();
  });
}
