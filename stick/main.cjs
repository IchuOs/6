// The stick maker: makes a USB stick with IchuOs on it. The page (page.html) shows, this file does.
const { app, BrowserWindow, dialog, ipcMain, powerSaveBlocker } = require('electron')
const { spawn, execFile } = require('node:child_process')
const fs = require('node:fs'), path = require('node:path'), os = require('node:os')

const root = path.join(__dirname, '..'), out = path.join(root, 'system', 'out'), image = path.join(out, 'ichuos.img')
const read = (f) => { try { return fs.readFileSync(f, 'utf8').trim() } catch { return '' } }
const pretend = process.env.ICHU_STICK_PRETEND // a file to write into, to try it without a stick
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ichuos-stick-'))
let win, find, making = null, writing = null, note = {}

const file = () => {
  const want = read(path.join(root, 'system', 'version')), have = read(path.join(out, 'version'))
  let size = 0; try { size = fs.statSync(image).size } catch { /* not made yet */ }
  return { size, ready: size > 5e8 && have === want, os: (read(path.join(root, 'app', 'claude_apps.py')).match(/^OS = "([\d.]+)"/m) || [])[1] || '' }
}
const docker = () => new Promise((ok) => execFile('docker', ['info', '--format', '{{.ServerVersion}}'], { timeout: 15000, windowsHide: true }, (e, o) => ok(e?.code === 'ENOENT' ? 'none' : e || !o.trim() ? 'asleep' : 'on')))

async function make() {
  if (making) return
  making = { step: 'docker', t0: Date.now(), done: 0 }
  const trouble = (say) => { making = { ...making, kill: null, step: 'trouble', say } }
  let d = await docker()
  if (d === 'asleep') {
    execFile('docker', ['desktop', 'start'], { windowsHide: true }, () => {})
    for (let i = 0; i < 40 && d === 'asleep'; i++) { await new Promise((r) => setTimeout(r, 3000)); d = await docker() }
  }
  if (d !== 'on') return trouble(d === 'none' ? 'Docker Desktop is not on this PC. Install it from docker.com, then try again.' : 'Docker did not start. Open Docker Desktop, wait until it is ready, then try again.')
  making.step = 'build'
  const { build } = await import('../system/build.mjs')
  const ok = await build((x) => { Object.assign(making, x) }, (kill) => { making.kill = kill })
  if (ok && file().ready) making = { ...making, kill: null, step: 'ready' }
  else trouble('The IchuOs file could not be made. What went wrong is in system\\build.log.')
}

function go(stick) {
  if (writing) return
  const state = path.join(tmp, 'state.json'), stop = path.join(tmp, 'stop'), job = path.join(tmp, 'job.json')
  for (const f of [state, stop]) fs.rmSync(f, { force: true })
  fs.writeFileSync(job, JSON.stringify({ n: stick.n, mark: stick.mark, image }))
  writing = { state, stop, stay: powerSaveBlocker.start('prevent-app-suspension') }; note = { step: 'ask', done: 0 }
  const closed = () => {
    if (!writing) return
    let s = {}; try { s = JSON.parse(read(state)) } catch { /* it never began */ }
    powerSaveBlocker.stop(writing.stay); writing = null
    note = ['ready', 'trouble'].includes(s.step) ? s : { step: 'trouble', say: s.step ? 'The writing stopped before it was done. Try again.' : 'Windows needs your yes before a stick can be written. Nothing was changed.' }
  }
  // The writer runs in this same program, as plain Node. Only the first PowerShell can ask Windows for an administrator, and it waits until the writer is done.
  const ps = (c) => Buffer.from(c, 'utf16le').toString('base64'), q = (x) => `'${x.replace(/'/g, "''")}'`
  const args = [path.join(__dirname, 'write.mjs'), job, ...(pretend ? ['--into', pretend] : [])].map((x) => `"${x}"`).join(' ')
  const inner = `$env:ELECTRON_RUN_AS_NODE='1';Start-Process -FilePath ${q(process.execPath)} -ArgumentList ${q(args)} -WindowStyle Hidden -Wait`
  const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', ps(`Start-Process -FilePath powershell.exe -ArgumentList '-NoProfile -NonInteractive -EncodedCommand ${ps(inner)}' ${pretend ? '' : '-Verb RunAs'} -WindowStyle Hidden -Wait`)], { windowsHide: true, stdio: 'ignore' })
  p.on('error', closed); p.on('close', closed)
}

const DO = {
  file, go,
  make: () => { make() }, // not waited for: making() tells how far it is
  making: () => making && { step: making.step, done: making.done, words: making.words, say: making.say, secs: Math.round((Date.now() - making.t0) / 1000) },
  again: () => { making = null },
  sticks: async () => {
    if (pretend) return fs.existsSync(pretend) ? [{ n: 9, name: 'Pretend stick', size: 31.2e9, letters: ['E'], why: '', mark: 'x' }] : []
    find ??= await import('./sticks.mjs'); return find.sticks()
  },
  state: () => { if (writing) try { note = JSON.parse(read(writing.state)) } catch { /* between two writes */ } return note },
  quit: () => app.quit(),
}
ipcMain.handle('do', (e, what, arg) => { if (e.senderFrame !== win?.webContents.mainFrame || !Object.hasOwn(DO, what)) throw new Error('no'); return DO[what](arg) })

app.setPath('userData', path.join(tmp, 'window'))
app.whenReady().then(() => {
  win = new BrowserWindow({ width: 1160, height: 760, minWidth: 900, minHeight: 640, useContentSize: true, title: 'IchuOs stick maker', backgroundColor: '#0b0a2e', autoHideMenuBar: true, icon: path.join(root, 'shell', 'engines', 'electron', 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false } })
  win.removeMenu()
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => e.preventDefault())
  win.on('close', (e) => {
    if (!writing && !making?.kill) return
    const stay = dialog.showMessageBoxSync(win, { type: 'warning', buttons: ['Keep going', 'Stop'], defaultId: 0, cancelId: 0, title: 'IchuOs stick maker', message: 'It is not done yet.', detail: 'If you stop now, nothing is ready. You can start again any time.' }) === 0
    if (stay) return e.preventDefault()
    if (writing) fs.writeFileSync(writing.stop, '')
    making?.kill?.()
  })
  win.loadFile(path.join(__dirname, 'page.html'))
})
app.on('window-all-closed', () => app.quit())
