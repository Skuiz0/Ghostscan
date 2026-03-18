const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const scanner = require('./scanner/index')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 700,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0a0c0f',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.loadFile('renderer/index.html')
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// IPC — lancement du scan
ipcMain.handle('start-scan', async (event, targetUrl) => {
  const results = { url: targetUrl, findings: [], routes: [], headers: {} }

  // Callback pour envoyer les résultats en live au renderer
  const onFinding = (finding) => {
    mainWindow.webContents.send('finding', finding)
  }

  const onProgress = (msg) => {
    mainWindow.webContents.send('progress', msg)
  }

  try {
    await scanner.run(targetUrl, { onFinding, onProgress })
    mainWindow.webContents.send('scan-done')
  } catch (err) {
    mainWindow.webContents.send('scan-error', err.message)
  }
})

// IPC — contrôles fenêtre
ipcMain.on('window-minimize', () => mainWindow.minimize())
ipcMain.on('window-maximize', () => {
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize()
})
ipcMain.on('window-close', () => mainWindow.close())
