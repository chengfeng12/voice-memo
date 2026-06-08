import { contextBridge, ipcRenderer } from 'electron'

/**
 * 预加载脚本：安全地暴露有限的 Electron API 给渲染进程
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // 托盘操作
  onTrayAction: (callback: (action: string) => void) => {
    ipcRenderer.on('tray-action', (_event, action) => callback(action))
  },

  // 快捷键
  onShortcut: (callback: (action: string) => void) => {
    ipcRenderer.on('shortcut', (_event, action) => callback(action))
  },

  // 平台信息
  platform: process.platform,
  isElectron: true,
})
