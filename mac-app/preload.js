const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Store operations
  getStoreValue: (key) => ipcRenderer.invoke('get-store-value', key),
  setStoreValue: (key, value) => ipcRenderer.invoke('set-store-value', key, value),
  deleteStoreValue: (key) => ipcRenderer.invoke('delete-store-value', key),
  
  // Dialog operations
  showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),
  
  // Navigation handlers
  onShowLogin: (callback) => ipcRenderer.on('show-login', callback),
  onShowDashboard: (callback) => ipcRenderer.on('show-dashboard', callback),
  
  // App info
  platform: process.platform,
  arch: process.arch
});
