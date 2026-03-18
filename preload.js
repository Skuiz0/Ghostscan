const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('ghostscan', {
  startScan: (url) => ipcRenderer.invoke('start-scan', url),
  onFinding: (cb) => ipcRenderer.on('finding', (_, data) => cb(data)),
  onProgress: (cb) => ipcRenderer.on('progress', (_, msg) => cb(msg)),
  onDone: (cb) => ipcRenderer.on('scan-done', () => cb()),
  onError: (cb) => ipcRenderer.on('scan-error', (_, msg) => cb(msg)),
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close')
})
