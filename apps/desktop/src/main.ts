import { app, BrowserWindow, Tray, Menu, globalShortcut, nativeImage, Notification } from 'electron'
import path from 'path'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

const isDev = !app.isPackaged
const WEB_URL = isDev ? 'http://localhost:5173' : `file://${path.join(__dirname, '../../web/dist/index.html')}`

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'VoiceMemo — 语音识别助手',
    icon: path.join(__dirname, '../resources/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  })

  mainWindow.loadURL(WEB_URL)

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // 关闭窗口 → 最小化到托盘
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray() {
  const iconPath = path.join(__dirname, '../resources/tray-icon.png')
  // 回退：没有图标文件就用原生 image 从空数据创建
  const icon = nativeImage.createEmpty()

  tray = new Tray(icon.resize({ width: 16, height: 16 }))
  tray.setToolTip('VoiceMemo')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '开始识别',
      click: () => {
        mainWindow?.show()
        mainWindow?.webContents.send('tray-action', 'start')
      },
    },
    {
      label: '打开主窗口',
      click: () => mainWindow?.show(),
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    mainWindow?.show()
  })
}

function registerShortcuts() {
  // 开始/停止识别
  globalShortcut.register('CommandOrControl+Shift+R', () => {
    mainWindow?.webContents.send('shortcut', 'toggle-recording')
  })

  // 暂停/继续
  globalShortcut.register('CommandOrControl+Shift+P', () => {
    mainWindow?.webContents.send('shortcut', 'toggle-pause')
  })
}

function showNotification(title: string, body: string) {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show()
  }
}

// ============================================================
// App 生命周期
// ============================================================

// 禁用硬件加速时添加 app.isQuitting 类型扩展
declare module 'electron' {
  interface App {
    isQuitting?: boolean
  }
}

app.whenReady().then(() => {
  createWindow()
  createTray()
  registerShortcuts()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

// 第二个实例启动时，聚焦已有窗口
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }
})

// macOS 单实例
if (!app.requestSingleInstanceLock()) {
  app.quit()
}

export { showNotification }
