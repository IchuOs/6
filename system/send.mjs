// Sends apps from AppStore/apps/ and the newest IchuOs to the laptop over the home network. The laptop's parent page shows the address and code.
//   node system/send.mjs            asks what to send
//   node system/send.mjs dino-dinner update     sends these
//   node system/send.mjs pack <file>           puts the newest IchuOs in a file, for node AppStore/tools/store.mjs system
import { createHash, createHmac } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { gzipSync } from 'node:zlib'
import { bring } from '../shell/bring.mjs'

const root = path.join(import.meta.dirname, '..'), memory = path.join(import.meta.dirname, 'laptop.json')
const io = readline.createInterface({ input: process.stdin, output: process.stdout })
const stop = (text) => { console.log(`\n  ${text}\n`); process.exit(1) }

function walk(dir, keep = () => true, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name), rel = path.relative(base, f).split(path.sep).join('/')
    return !keep(rel, e) ? [] : e.isDirectory() ? walk(f, keep, base) : [[rel, f]]
  })
}
const parcel = (files) => gzipSync(JSON.stringify({ files: Object.fromEntries(files.map(([name, f]) => [name, readFileSync(f).toString('base64')])) }))

function update() {
  bring()
  const el = path.join(root, 'shell/engines/electron')
  return parcel([
    ...walk(path.join(root, 'app'), (rel) => /^(web(\/.*)?|starter(\/.*)?|ichuos\.py|claude_apps\.py|market\.py|moved\.py|device\.py|receive\.py|helper\.py|phone\.py|phone\.html|hear\.py)$/.test(rel)).map(([r, f]) => [`app/${r}`, f]),
    ...['main.js', 'preload.js', 'site.js', 'rules.js', 'icon.png', 'package.json'].map((n) => [`window/${n}`, path.join(el, n)]),
    ['version', path.join(root, 'system/version')],
  ])
}

async function where() {
  const was = existsSync(memory) ? JSON.parse(readFileSync(memory, 'utf8')) : {}
  if (was.address && was.code) return was
  console.log('\n  On the laptop, open Parents, Laptop and switch on "Receive from my computer".\n')
  const address = (await io.question('  Address: ')).trim(), code = (await io.question('  Code: ')).trim().toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(...)(?=.)/g, '$1-')
  return { address, code }
}

async function send(to, what, body) {
  const base = `http://${to.address.includes(':') ? to.address : `${to.address}:4790`}`
  let hello
  try { hello = await (await fetch(`${base}/hello`, { signal: AbortSignal.timeout(8000) })).json() } catch { return 'The laptop did not answer. Is it on, on the same Wi-Fi, and is "Receive from my computer" switched on?' }
  const seal = createHmac('sha256', to.code).update(`${hello.ticket}\n${what}\n${createHash('sha256').update(body).digest('hex')}`).digest('hex')
  const r = await fetch(base + what, { method: 'POST', body, headers: { 'X-Ticket': hello.ticket, 'X-Seal': seal } })
  const j = await r.json()
  return r.ok ? { got: j.got } : j.error
}

if (process.argv[2] === 'pack') { // only puts the newest IchuOs in a file, for the AppStore
  writeFileSync(process.argv[3], update()); console.log(`Packed IchuOs in ${process.argv[3]}`); process.exit(0)
}
const apps = readdirSync(path.join(root, 'AppStore/apps'), { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name)
let pick = process.argv.slice(2)
if (!pick.length) {
  const all = [...apps, 'update'], name = (a) => a === 'update' ? `The newest IchuOs (version ${readFileSync(path.join(root, 'system/version'), 'utf8').trim()})` : JSON.parse(readFileSync(path.join(root, 'AppStore/apps', a, 'app.json'), 'utf8')).name
  console.log('\n  What should go to the laptop?\n')
  all.forEach((a, i) => console.log(`    ${i + 1}  ${name(a)}`))
  const say = (await io.question('\n  Type the number, several with spaces, or "all": ')).trim()
  pick = say.toLowerCase() === 'all' ? all : say.split(/\s+/).map((n) => all[n - 1]).filter(Boolean)
  if (!pick.length) stop('Nothing was sent.')
}
if (pick[0] === 'all') pick = [...apps, 'update']
for (const p of pick) if (p !== 'update' && !apps.includes(p)) stop(`There is no app called ${p}.`)
const to = await where()
for (const p of pick) {
  const r = p === 'update' ? await send(to, '/update', update()) : await send(to, `/app/${p}`, parcel(walk(path.join(root, 'AppStore/apps', p))))
  if (typeof r === 'string') { if (/code|answer/.test(r) && existsSync(memory)) writeFileSync(memory, '{}'); stop(r) }
  console.log(`  Sent: ${r.got}`)
}
writeFileSync(memory, JSON.stringify(to))
console.log('\n  Apps are in the AppStore on the laptop now. A new IchuOs waits in Parents, Laptop.\n')
io.close()
