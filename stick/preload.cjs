const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('ask', (what, arg) => ipcRenderer.invoke('do', what, arg))
