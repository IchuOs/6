// The test every window engine must pass: node contract/test.mjs [engine]
// Starts a stand-in for IchuOs and a few fake websites, opens the real window, and tries to get around the rules.
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { load } from '../start.mjs'

const name = process.argv[2] || JSON.parse(readFileSync(path.join(import.meta.dirname, '../engine.json'), 'utf8')).engine
const file = `ichuos-test-${process.pid}.bin`
const hits = []
let list = 'on', mic = false, finish
const done = new Promise((r) => (finish = r))
const listen = (handler) => new Promise((r) => { const s = http.createServer(handler).listen(0, () => r(s)) })
const html = (res, body, title = 'Good') => res.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><title>${title}</title>${body}`)

const web = await listen((req, res) => {
  const port = web.address().port, host = req.headers.host.split(':')[0], bad = `http://bad.localhost:${port}/`, good = `http://good.localhost:${port}`
  if (req.url === '/favicon.ico') return res.writeHead(404).end()
  hits.push(`${host} ${req.url}`)
  const script = (s) => html(res, `<body><script>${s}</script>`)
  const pages = {
    '/leave-link': () => script(`const a=document.createElement('a');a.href='${bad}';a.textContent='x';document.body.append(a);a.click()`),
    '/leave-script': () => script(`location.href='${bad}'`),
    '/leave-form': () => script(`const f=document.createElement('form');f.method='post';f.action='${bad}';document.body.append(f);f.submit()`),
    '/leave-redirect': () => res.writeHead(302, { Location: bad }).end(),
    '/leave-refresh': () => html(res, `<meta http-equiv="refresh" content="0;url=${bad}">`),
    '/leave-popup': () => script(`window.open('${bad}')`),
    '/leave-blank': () => script(`const a=document.createElement('a');a.href='${bad}';a.target='_blank';a.textContent='x';document.body.append(a);a.click()`),
    '/popup-good': () => script(`window.open('${good}/two')`),
    '/frame': () => html(res, `<iframe src="${bad}"></iframe><iframe src="/inside"></iframe>`),
    '/parts': () => html(res, `<img src="http://cdn.localhost:${port}/pic.svg"><script>fetch('http://localhost:${home.address().port}/secret',{mode:'no-cors'}).catch(()=>{});new Image().src='http://127.0.0.1:${home.address().port}/secret'</script>`),
    '/asks': () => script(`const say=(k,v)=>fetch('/says?'+k+'='+v);
      const media=(k,c)=>(navigator.mediaDevices?navigator.mediaDevices.getUserMedia(c).then(()=>say(k,'yes')):Promise.reject()).catch(()=>say(k,'no'));media('camera',{video:true});media('microphone',{audio:true});
      navigator.geolocation?navigator.geolocation.getCurrentPosition(()=>say('location','yes'),()=>say('location','no')):say('location','no');
      (window.Notification?Notification.requestPermission():Promise.resolve('denied')).then(p=>say('notifications',p==='granted'?'yes':'no'));
      say('bridge',window.ichuWindow||window.require||window.process?'yes':'no')`),
    '/box': () => html(res, `<form onsubmit="event.preventDefault();fetch('/said?'+encodeURIComponent(q.value))"><input id="q" autofocus></form><script>q.focus()</script>`),
    '/box-frame': () => html(res, `<iframe src="/box"></iframe>`),
    '/download': () => res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${file}"` }).end('x'),
    '/beat': () => script(`setInterval(()=>fetch('/beating'),100)`),
    '/pic.svg': () => res.writeHead(200, { 'Content-Type': 'image/svg+xml' }).end('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  }
  ;(pages[req.url] ?? (() => html(res, '<h1>Hello</h1>')))()
})
const home = await listen((req, res) => {
  const json = (v) => res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(v))
  const url = req.url.split('?')[0]
  if (url === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>IchuOs window test</title><body style="font:20px sans-serif"><p>Testing the window. It closes by itself.</p><script src="/page.js"></script>')
  if (url === '/page.js') return res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(`const SITE_PORT=${web.address().port};` + readFileSync(path.join(import.meta.dirname, 'page.js'), 'utf8'))
  if (url === '/api/sites') return list === 'down' ? res.writeHead(500).end() : json({ sites: list === 'on' ? ['good.localhost'] : [] })
  if (url === '/api/media') return json({ camera: false, microphone: mic })
  if (url.startsWith('/mic-')) { mic = url === '/mic-on'; return json({}) }
  if (url === '/boxed') return res.writeHead(200, { 'Content-Type': 'text/html' }).end(`<script>navigator.mediaDevices.getUserMedia({audio:true}).then(()=>'yes',()=>'no').then((v)=>parent.postMessage('mic '+v,'*'))</script>`)
  if (url === '/hits') return json(hits)
  if (url.startsWith('/sites-')) { list = url.slice(7); return json({}) }
  if (url === '/done') { let b = ''; req.on('data', (c) => (b += c)).on('end', () => { json({}); finish(JSON.parse(b)) }); return }
  hits.push(`HOME ${url}`)
  res.writeHead(404).end()
})

const data = mkdtempSync(path.join(os.tmpdir(), 'ichuos-window-'))
const { file: program, args } = await load(name)
const child = spawn(program, [...args, '--use-fake-device-for-media-stream'], { stdio: 'inherit', env: { ...process.env, ICHUOS_URL: `http://localhost:${home.address().port}`, ICHUOS_TEST: '1', ICHUOS_WINDOW: '900x640', ICHUOS_DATA_DIR: data } })
const late = new Promise((r) => setTimeout(r, 120_000, [['finished within two minutes', false, hits.slice(-5).join(', ')]]))
const gone = new Promise((r) => child.on('exit', () => r([['the window stayed open', false, '']])))
const checks = await Promise.race([done, late, gone])
const saved = readdirSync(path.join(os.homedir(), 'Downloads')).some((f) => f.startsWith(file.slice(0, -4)))
checks.push(['saves no downloads', !saved, file])
child.kill()
for (const s of [web, home]) { s.closeAllConnections(); s.close() }
await new Promise((r) => setTimeout(r, 800))
try { rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }) } catch {}
for (const [what, ok, info] of checks) console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok ? '' : `: ${info}`}`)
const bad = checks.filter((c) => !c[1]).length
console.log(`\n${name}: ${checks.length - bad} of ${checks.length} passed`)
process.exit(bad ? 1 : 0)
