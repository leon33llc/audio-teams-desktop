import { app, shell, BrowserWindow, ipcMain, nativeImage, clipboard, desktopCapturer, screen } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { existsSync } from 'fs'

let mainWindow: BrowserWindow | null = null
let borderWindow: BrowserWindow | null = null

const RECORDINGS_DIR = join(app.getPath('userData'), 'recordings')

async function ensureRecordingsDir(): Promise<void> {
  if (!existsSync(RECORDINGS_DIR)) {
    await mkdir(RECORDINGS_DIR, { recursive: true })
  }
}

function createWindow(): void {
  // Icon path differs between dev and production
  const iconPath = is.dev
    ? join(__dirname, '../../resources/icon.ico')
    : join(process.resourcesPath, 'icon.ico')

  mainWindow = new BrowserWindow({
    width: 220,
    height: 220,
    minWidth: 200,
    minHeight: 180,
    frame: false,
    transparent: false,
    resizable: true,
    skipTaskbar: false,
    icon: iconPath,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.setMenu(null)

  // Set always on top with highest level for Windows
  mainWindow.setAlwaysOnTop(true, 'screen-saver')

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Permitir abrir DevTools con F12 en cualquier modo
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F12') {
      mainWindow?.webContents.toggleDevTools()
      event.preventDefault()
    }
  })
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.audioteamsdesktop.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  await ensureRecordingsDir()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// IPC Handlers

ipcMain.handle('minimize-window', () => {
  mainWindow?.minimize()
})

ipcMain.handle('close-window', () => {
  mainWindow?.close()
})

ipcMain.handle('save-recording', async (_event, arrayBuffer: ArrayBuffer, filename: string) => {
  const filePath = join(RECORDINGS_DIR, filename)
  const buffer = Buffer.from(arrayBuffer)
  await writeFile(filePath, buffer)
  return filePath
})

ipcMain.handle('delete-recording', async (_event, filename: string) => {
  const filePath = join(RECORDINGS_DIR, filename)
  try {
    await unlink(filePath)
  } catch {
    // File may not exist, ignore
  }
})

ipcMain.handle('get-recording-path', (_event, filename: string) => {
  return join(RECORDINGS_DIR, filename)
})

ipcMain.handle('open-teams', () => {
  shell.openExternal('msteams://')
})

ipcMain.on('start-drag', (event, filePath: string) => {
  if (!existsSync(filePath)) return

  const icon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')

  event.sender.startDrag({
    file: filePath,
    icon: icon
  })
})

ipcMain.handle('set-always-on-top', (_event, value: boolean) => {
  mainWindow?.setAlwaysOnTop(value)
})

ipcMain.handle('copy-file-path', (_event, filePath: string) => {
  clipboard.writeText(filePath)
})

ipcMain.handle('show-in-folder', (_event, filePath: string) => {
  shell.showItemInFolder(filePath)
})

// Screen capture IPC handlers
ipcMain.handle('get-screen-sources', async () => {
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: { width: 320, height: 180 },
    fetchWindowIcons: false
  })

  const displays = screen.getAllDisplays()

  // Log para debug
  console.log('=== SCREEN SOURCES DEBUG ===')
  console.log('Sources from desktopCapturer:')
  sources.forEach((s, i) => {
    console.log(`  [${i}] id: ${s.id}, name: ${s.name}, display_id: ${s.display_id}`)
  })
  console.log('Displays from screen.getAllDisplays():')
  displays.forEach((d, i) => {
    console.log(`  [${i}] id: ${d.id}, bounds: ${JSON.stringify(d.bounds)}`)
  })
  console.log('============================')

  return sources.map((source) => {
    // Usar display_id del source para encontrar el display correcto
    const display = displays.find(d => d.id.toString() === source.display_id.toString()) || displays[0]
    console.log(`Mapping source ${source.id} (display_id: ${source.display_id}) -> display ${display.id} bounds: ${JSON.stringify(display.bounds)}`)
    return {
      id: source.id,
      name: source.name,
      thumbnail: source.thumbnail.toDataURL(),
      displayId: source.display_id,
      bounds: display.bounds
    }
  })
})

ipcMain.handle('resize-window', (_event, width: number, height: number) => {
  if (mainWindow) {
    mainWindow.setSize(width, height)
    // No centrar - mantener posición actual
  }
})

// Recording border overlay - Solo borde superior para evitar problemas de DPI
ipcMain.handle('show-recording-border', (_event, bounds: { x: number; y: number; width: number; height: number }) => {
  const { x, y, width } = bounds
  const borderHeight = 6 // Altura de la barra superior
  console.log('Recording border (top only) - position:', { x, y, width, height: borderHeight })

  // Crear ventana overlay solo en la parte superior
  borderWindow = new BrowserWindow({
    x,
    y,
    width,
    height: borderHeight,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
    resizable: false,
    movable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Hacer click-through
  borderWindow.setIgnoreMouseEvents(true)

  // HTML con barra roja sólida
  const borderHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { margin: 0; padding: 0; }
        html, body {
          width: 100%;
          height: 100%;
          background: transparent;
          overflow: hidden;
        }
        .top-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
          background: #e94560;
          pointer-events: none;
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      </style>
    </head>
    <body>
      <div class="top-bar"></div>
    </body>
    </html>
  `

  borderWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(borderHTML)}`)
})

ipcMain.handle('hide-recording-border', () => {
  if (borderWindow) {
    borderWindow.close()
    borderWindow = null
  }
})
