// The IchuOs window, made with Electron. What it must do is in ../../README.md; which addresses may load is in rules.js.
const { app, BrowserWindow, WebContentsView, Menu, ipcMain, screen, session } = require('electron')
const path = require('node:path')
const { mayLoad, hostOf } = require('./rules')

const env = process.env
const TEST = env.ICHUOS_TEST === '1'
const HOME = new URL(env.ICHUOS_URL || 'http://localhost:4780')
if (HOME.protocol !== 'http:' || HOME.hostname !== 'localhost') throw new Error('ICHUOS_URL must be on this computer')

app.enableSandbox()
if (env.ICHUOS_DATA_DIR) app.setPath('userData', path.resolve(env.ICHUOS_DATA_DIR))

let win = null // the IchuOs page
let site = null // the website inside it, or null
let sites = [] // the parent's list, read again at every site.open
let turn = 0 // goes up at every open and close, so a slow answer cannot act on a newer page

const tell = (event, data) => win && !win.isDestroyed() && win.webContents.send('ichu', event, data)

async function readSites() {
  try {
    const r = await fetch(new URL('/api/sites', HOME), { signal: AbortSignal.timeout(4000) })
    const list = (await r.json()).sites
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string' && s) : []
  } catch {
    return []
  }
}

const allowed = (kind, address) => mayLoad(kind, address, sites, TEST)

/** Every request a website makes passes here, however the move started: link, script, form, redirect or refresh. */
function guardWebsites(web) {
  web.webRequest.onBeforeRequest((d, done) => {
    const kind = d.resourceType === 'mainFrame' ? 'page' : d.resourceType === 'subFrame' ? 'frame' : 'part'
    const ok = allowed(kind, d.url)
    if (!ok && kind === 'page') stopped(d.url)
    done({ cancel: !ok })
  })
  web.setPermissionRequestHandler((_w, _p, done) => done(false))
  web.setPermissionCheckHandler(() => false)
  web.setDevicePermissionHandler(() => false)
  web.on('will-download', (e) => e.preventDefault())
  // Some sites turn away browsers they do not know by name.
  web.setUserAgent(web.getUserAgent().replace(/\s(Electron|ichuos-window|IchuOs)\/\S+/gi, ''))
}

let lastStop = { url: '', at: 0 }
function stopped(address) {
  if (!site || !/^https?:/i.test(address)) return
  if (lastStop.url === address && Date.now() - lastStop.at < 1500) return // one move can be caught twice
  lastStop = { url: address, at: Date.now() }
  tell('site.blocked', { host: hostOf(address) })
}

function report() {
  if (!site) return
  const w = site.webContents
  const url = w.getURL()
  if (!allowed('page', url)) return
  const h = w.navigationHistory
  tell('site.page', { host: hostOf(url), url, title: w.getTitle(), back: h.canGoBack(), forward: h.canGoForward() })
}

function place(box) {
  const n = ['x', 'y', 'width', 'height'].map((k) => Math.round(Number(box?.[k])))
  if (site && n.every(Number.isFinite)) site.setBounds({ x: n[0], y: n[1], width: Math.max(0, n[2]), height: Math.max(0, n[3]) })
}

function show(on) {
  if (!site) return
  site.setVisible(on)
  site.webContents.setAudioMuted(!on)
  if (!on) win.webContents.focus()
}

function makeSite() {
  const view = new WebContentsView({
    webPreferences: { partition: 'persist:websites', sandbox: true, contextIsolation: true, nodeIntegration: false, safeDialogs: true, devTools: false, spellcheck: false, preload: path.join(__dirname, 'site.js'), nodeIntegrationInSubFrames: true },
  })
  const w = view.webContents
  fullScreenKey(w)
  const guard = (e) => {
    if (allowed(e.isMainFrame ? 'page' : 'frame', e.url)) return
    e.preventDefault()
    if (e.isMainFrame) stopped(e.url)
  }
  w.on('will-frame-navigate', guard)
  w.on('will-redirect', guard)
  w.setWindowOpenHandler(({ url }) => {
    if (allowed('page', url)) setImmediate(() => site === view && w.loadURL(url).catch(() => {}))
    else stopped(url)
    return { action: 'deny' }
  })
  w.on('will-prevent-unload', (e) => e.preventDefault()) // no "Leave this page?" question
  // Scrollbars as on a tablet: thin, and none along the bottom. Wide ones take space and push some sites sideways.
  w.on('dom-ready', () => w.insertCSS('::-webkit-scrollbar{width:10px;height:0}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#8d82ad99;border-radius:9px;border:2px solid transparent;background-clip:padding-box}html{scrollbar-width:auto!important}', { cssOrigin: 'user' }).catch(() => {}))
  w.on('did-navigate', report)
  w.on('did-navigate-in-page', (_e, _url, main) => main && report())
  w.on('page-title-updated', report)
  w.on('did-start-loading', () => site === view && tell('site.loading', { on: true }))
  w.on('did-stop-loading', () => site === view && (tell('site.loading', { on: false }), report()))
  w.on('did-fail-load', (_e, code, _text, url, main) => {
    // -3: replaced by another move. -20: stopped by us, already told.
    if (main && site === view && code !== -3 && code !== -20) tell('site.failed', { url })
  })
  w.on('render-process-gone', () => site === view && tell('site.failed', { url: w.getURL() }))
  // File pickers would show the files on this computer, and printing opens a system window.
  try {
    w.debugger.attach('1.3')
    w.debugger.sendCommand('Page.enable')
    w.debugger.sendCommand('Page.setInterceptFileChooserDialog', { enabled: true })
    w.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', { source: 'window.print = () => {}' })
  } catch (e) {
    console.error('File pickers could not be turned off:', e.message)
    return null
  }
  view.setBackgroundColor('#ffffff')
  return view
}

function endSite() {
  turn++
  if (!site) return
  const old = site
  site = null
  win.contentView.removeChildView(old)
  old.webContents.close({ waitForBeforeUnload: false })
}

const commands = {
  async 'site.open'({ url, box } = {}) {
    const mine = ++turn
    lastStop = { url: '', at: 0 }
    const list = await readSites()
    if (mine !== turn) return
    sites = list
    if (!allowed('page', url)) {
      if (site) show(false)
      tell('site.blocked', { host: hostOf(url) })
      return
    }
    if (site && site.webContents.getURL() === new URL(url).href) {
      place(box)
      show(true)
      return report()
    }
    if (!site) {
      site = makeSite()
      if (!site) return tell('site.failed', { url })
      win.contentView.addChildView(site)
    }
    place(box)
    show(true)
    site.webContents.loadURL(url).catch(() => {}) // did-fail-load reports it
  },
  'site.box': ({ box } = {}) => place(box),
  'site.show': ({ on } = {}) => show(!!on),
  'site.back': () => site?.webContents.navigationHistory.goBack(),
  'site.forward': () => site?.webContents.navigationHistory.goForward(),
  'site.close': endSite,
  'site.type': ({ text } = {}) => {
    if (!site || typeof text !== 'string' || text.length > 20) return
    site.webContents.focus()
    site.webContents.insertText(text)
  },
  'site.key': ({ key } = {}) => {
    const k = { back: 'Backspace', enter: 'Return' }[key]
    if (!site || !k) return
    site.webContents.focus()
    site.webContents.sendInputEvent({ type: 'keyDown', keyCode: k })
    if (k === 'Return') site.webContents.sendInputEvent({ type: 'char', keyCode: '\r' })
    site.webContents.sendInputEvent({ type: 'keyUp', keyCode: k })
  },
}

ipcMain.on('ichu', (e, command, data) => {
  if (!win || e.sender !== win.webContents || e.senderFrame?.origin !== HOME.origin) return
  if (Object.hasOwn(commands, command)) commands[command](data ?? undefined)
})

// From site.js, which runs beside every website. It can say this and nothing else.
ipcMain.on('ichu-typing', (e, d) => {
  if (site && e.sender === site.webContents) tell('site.typing', { on: !!d?.on, touch: !!d?.touch })
})

/** IchuOs's own page may use the IchuOs server and nothing else. */
function guardIchuOs(own) {
  own.webRequest.onBeforeRequest((d, done) => {
    const u = new URL(d.url)
    done({ cancel: !(u.origin === HOME.origin || ['data:', 'blob:', 'about:'].includes(u.protocol)) })
  })
  // Wi-Fi coming up can cut off a file that is just loading. Then the page would miss a font or a script, so load it again.
  let again = null
  own.webRequest.onErrorOccurred((d) => {
    if (!/NETWORK_CHANGED|NETWORK_IO_SUSPENDED|CONNECTION_(RESET|REFUSED|CLOSED)/.test(d.error) || d.resourceType === 'mainFrame' || /\/api\//.test(d.url)) return
    clearTimeout(again)
    again = setTimeout(() => win && !win.isDestroyed() && win.webContents.reload(), 800)
  })
  const copy = 'clipboard-sanitized-write' // the parent's "Copy the summary" button
  // Camera and microphone: only for IchuOs's own page, never an app's box inside it, and only while the parent has them switched on.
  let may = {}
  const ask = async () => { try { may = await (await fetch(new URL('/api/media', HOME), { signal: AbortSignal.timeout(3000) })).json() } catch { may = {} } }
  const media = (types) => types.length > 0 && types.every((t) => (t === 'video' ? may.camera : t === 'audio' ? may.microphone : false) === true)
  own.setPermissionRequestHandler(async (w, p, done, d) => {
    if (p !== 'media') return done(p === copy)
    if (w !== win?.webContents || !d.isMainFrame || new URL(d.requestingUrl).origin !== HOME.origin) return done(false)
    await ask()
    done(media(d.mediaTypes ?? []))
  })
  own.setPermissionCheckHandler((_w, p, origin, d) => p === copy || (p === 'media' && d.isMainFrame !== false && origin.replace(/\/$/, '') === HOME.origin && media([d.mediaType])))
  ask()
  own.setDevicePermissionHandler(() => false)
  own.on('will-download', (e) => e.preventDefault())
}

/** F11 fills the screen and goes back, except on the laptop, where IchuOs always fills it. */
function fullScreenKey(web) {
  web.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown' || k.key !== 'F11') return
    e.preventDefault()
    if (env.ICHUOS_KIOSK !== '1' && !k.isAutoRepeat) win.setFullScreen(!win.isFullScreen())
  })
}

async function start() {
  Menu.setApplicationMenu(null) // also removes the shortcuts for reload, zoom and developer tools
  guardIchuOs(session.defaultSession)
  guardWebsites(session.fromPartition('persist:websites'))
  const size = /^(\d+)x(\d+)$/.exec(env.ICHUOS_WINDOW || '')
  const kiosk = env.ICHUOS_KIOSK === '1'
  win = new BrowserWindow({
    title: 'IchuOs', icon: path.join(__dirname, 'icon.png'), backgroundColor: '#7a2bd0', show: false, useContentSize: true,
    width: size ? +size[1] : 1366, height: size ? +size[2] : 768, fullscreen: kiosk, kiosk, closable: !kiosk, minimizable: !kiosk,
    // Not slowed down when covered: the play-time clock runs in this page.
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false },
  })
  const room = screen.getPrimaryDisplay().workAreaSize, now = win.getSize()
  if (!kiosk && !size && (now[0] > room.width || now[1] > room.height)) win.maximize() // a small screen
  const w = win.webContents
  fullScreenKey(w)
  w.setWindowOpenHandler(() => ({ action: 'deny' }))
  w.on('will-navigate', (e) => new URL(e.url).origin !== HOME.origin && e.preventDefault())
  w.on('did-start-navigation', (e) => e.isMainFrame && !e.isSameDocument && endSite()) // IchuOs reloaded
  win.once('ready-to-show', () => (TEST ? win.showInactive() : win.show()))
  win.on('closed', () => { win = null; app.quit() })
  for (let wait = 250; win; wait = Math.min(3000, wait * 1.5)) {
    try { return await win.loadURL(HOME.href) } catch { await new Promise((r) => setTimeout(r, wait)) } // the server may still be starting
  }
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); win.webContents.reload() } }) // started again: show the newest build
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(start)
}
