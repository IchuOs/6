// The only thing the IchuOs page gets from this window: contract version 2. Websites get nothing.
const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('ichuWindow', {
  engine: 'electron',
  contract: 2,
  send: (command, data) => ipcRenderer.send('ichu', command, data),
  on: (listener) => { ipcRenderer.on('ichu', (_e, event, data) => listener(event, data)) },
})
