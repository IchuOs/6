// Plays an app from AppStore/apps/ in the real IchuOs window, with throwaway data, and reports what happened.
//
//   node shell/try-app.mjs <app> [--size 768x1366] [--out folder] [--scale 0.5] [step ...]
//
// Steps, in order:  tap:<css selector>   js:<code run inside the app>   host:<code run in IchuOs>   wait:<ms>   shot:<name>
// js and host print what they return. Pictures are saved as <out>/<name>.png. With no steps it waits a second and takes one.
// At the end it prints errors, what was recorded for Parents, and the stars. Exit code 1 means there were errors.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { load } from './start.mjs'

const root = path.join(import.meta.dirname, '..'), args = process.argv.slice(2), app = args.shift()
const option = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1] }
const size = option('--size', '1366x768'), scale = +option('--scale', 1), tmp = mkdtempSync(path.join(os.tmpdir(), 'ichuos-try-')), out = path.resolve(option('--out', path.join(os.tmpdir(), 'ichuos-shots')))
const steps = args.length ? args : ['wait:1000', `shot:${app}`]
if (!app) { console.log(readFileSync(import.meta.filename, 'utf8').split('\n').slice(0, 9).join('\n').replaceAll('// ', '').replaceAll('//', '')); process.exit(1) }
mkdirSync(out, { recursive: true })
const { engine } = JSON.parse(readFileSync(path.join(import.meta.dirname, 'engine.json'), 'utf8'))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const until = async (f, what) => { for (let i = 0; i < 100; i++) { try { const v = await f(); if (v) return v } catch {} await wait(150) } throw new Error(`${what} did not start`) }
const free = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)) }) })

async function connect(target, errors) {
  const ws = new WebSocket(target.webSocketDebuggerUrl), waiting = new Map()
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let n = 0
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data), p = m.params
    if (m.id) return waiting.get(m.id)?.(m)
    if (m.method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text)
    if (m.method === 'Log.entryAdded' && p.entry.level === 'error') errors.push(`${p.entry.text} ${p.entry.url ?? ''}`)
  }
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })) })
  await send('Runtime.enable'); await send('Log.enable')
  return {
    send, close: () => ws.close(),
    async run(code) {
      const r = (await send('Runtime.evaluate', { expression: `(async()=>{${/\breturn\b|;/.test(code) ? code : `return (${code})`}})()`, awaitPromise: true, returnByValue: true, userGesture: true })).result
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
      return r.result.value
    },
  }
}

const port = await free(), debug = await free(), home = `http://localhost:${port}`, errors = []
const server = spawn(process.platform === 'win32' ? 'python' : 'python3', [path.join(root, 'app/ichuos.py'), '--port', port, '--data', path.join(tmp, 'data'), '--apps', path.join(root, 'AppStore/apps')], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ICHUOS_DRAFTS: '1', ICHUOS_STORE: 'http://127.0.0.1:9/', ICHUOS_STORE_PUB: '00' } })
let view
try {
  await until(async () => (await fetch(`${home}/api/health`)).ok, 'IchuOs')
  let cookie = ''
  const post = async (what, body = {}) => {
    const r = await fetch(`${home}/api/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify(body) }), j = await r.json()
    cookie = r.headers.get('set-cookie')?.split(';')[0] ?? cookie
    if (!r.ok) throw new Error(`${what}: ${JSON.stringify(j)}`)
    return j
  }
  await post('setup', { name: 'Mia', pin: '2580' })
  await post('unlock', { pin: '2580' })
  const { apps: ready, broken } = await post('newapps'), mine = ready.find((a) => a.id === app)
  if (!mine) throw new Error(broken.find((b) => b.id === app)?.why ?? `there is no app called ${app} in AppStore/apps/`)
  await post('parent', { name: 'Mia', snd: 0 })
  await post('kid', { got: [`c-${app}`] })
  await post('lock')

  const { file, args: own } = await load(engine)
  view = spawn(file, [...own, `--remote-debugging-port=${debug}`], { stdio: 'ignore', env: { ...process.env, ICHUOS_URL: home, ICHUOS_TEST: '1', ICHUOS_WINDOW: size, ICHUOS_DATA_DIR: path.join(tmp, 'window') } })
  const targets = async () => (await fetch(`http://127.0.0.1:${debug}/json`)).json()
  const host = await connect(await until(async () => (await targets()).find((t) => t.type === 'page' && t.url.startsWith(home)), 'the window'), errors)
  await until(() => host.run(`typeof beat === 'function' && document.readyState === 'complete'`), 'IchuOs')
  await wait(3200) // the opening animation
  await host.run(`open('c-${app}')`)
  const inside = await connect(await until(async () => (await targets()).find((t) => t.url.startsWith(`${home}/apps/${app}/`)), 'the app'), errors)
  await wait(900)
  for (const step of steps) {
    const i = step.indexOf(':'), kind = step.slice(0, i), what = step.slice(i + 1)
    if (kind === 'wait') await wait(+what)
    else if (kind === 'shot') {
      const r = await host.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, ...(await host.run('return { width: innerWidth, height: innerHeight }')), scale } })
      writeFileSync(path.join(out, `${what}.png`), Buffer.from(r.result.data, 'base64'))
      console.log(`picture  ${path.join(out, `${what}.png`)}`)
    } else if (kind === 'tap') {
      if (!(await inside.run(`const e = document.querySelector(${JSON.stringify(what)}); if (!e) return false; const r = e.getBoundingClientRect(), o = { bubbles: true, pointerType: 'touch', pointerId: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('click', o)); return true`))) errors.push(`nothing to tap at ${what}`)
    } else if (kind === 'js' || kind === 'host') {
      const v = await (kind === 'js' ? inside : host).run(what)
      if (v !== undefined) console.log(`${kind}  ${JSON.stringify(v)}`)
    } else errors.push(`unknown step ${step}`)
  }
  const small = await inside.run(`return [...document.querySelectorAll('button,[role=button]')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.width < 48 || r.height < 48) }).map((b) => (b.textContent || b.getAttribute('aria-label') || b.className).slice(0, 30))`)
  const over = await inside.run(`return document.documentElement.scrollWidth - innerWidth`)
  if (small.length) errors.push(`too small for a finger: ${small.join(', ')}`)
  if (over > 0) errors.push(`${over} pixels too wide`)
  console.log('recorded', JSON.stringify(await host.run(`return { answers: my.ans, mistakes: my.miss, saved: my.saved ?? null, stars: my.stars }`)))
  host.close(); inside.close()
} catch (e) { errors.push(e.message) }
view?.kill(); server.kill()
await wait(700)
try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }) } catch {}
console.log(errors.length ? `PROBLEMS\n  ${[...new Set(errors)].join('\n  ')}` : 'no errors')
process.exit(errors.length ? 1 : 0)
