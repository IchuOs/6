// Runs inside the window under test, in the place of IchuOs. Uses only the contract, so it works with any engine.
const W = window.ichuWindow, checks = [], seen = [], wait = (ms) => new Promise((r) => setTimeout(r, ms))
const box = { x: 40, y: 80, width: 800, height: 500 }, good = `http://good.localhost:${SITE_PORT}`, bad = `http://bad.localhost:${SITE_PORT}`
const check = (name, ok, info = '') => checks.push([name, !!ok, ok ? '' : String(info)])
const hits = async () => (await fetch('/hits')).json()
const since = async (f) => { const a = (await hits()).length; await f(); return (await hits()).slice(a) }
const open = (url) => W.send('site.open', { url, box })
/** Waits for an event that matches, among those that came after this call started. */
async function event(name, match = () => true, ms = 6000) {
  const from = seen.length
  for (let t = 0; t < ms; t += 50) { const hit = seen.slice(from).find(([n, d]) => n === name && match(d)); if (hit) return hit[1]; await wait(50) }
  return null
}
const go = async (url, name = 'site.page', match) => { const e = event(name, match); open(url); return e }
const at = (p) => (d) => d.url === good + p

async function run() {
  check('gives the page the contract', W?.contract === 2 && W.send && W.on && W.engine)
  W.on((name, data) => seen.push([name, data]))
  let p = await go(good + '/', 'site.page', (d) => d.url === good + '/' && d.title === 'Good')
  check('opens an allowed site and reports it', p?.host === 'good.localhost' && p.back === false, JSON.stringify(seen))
  p = await go(`http://games.good.localhost:${SITE_PORT}/`, 'site.page', (d) => d.host === 'games.good.localhost'); check('opens its subdomain', p?.host === 'games.good.localhost', JSON.stringify(p))
  p = await go(good + '/parts', 'site.page', at('/parts')); await wait(700)
  check('pictures from other places load', (await hits()).includes('cdn.localhost /pic.svg'), await hits())
  check('cannot read from this computer', !(await hits()).some((h) => h.startsWith('HOME /secret')), await hits())

  for (const how of ['link', 'script', 'form', 'redirect', 'refresh', 'popup', 'blank']) {
    let b
    const h = await since(async () => { const e = event('site.blocked', (d) => d.host === 'bad.localhost', 5000); open(`${good}/leave-${how}`); b = await e; await wait(200) })
    check(`stops leaving by ${how}`, b && !h.some((x) => x.startsWith('bad.')), `${JSON.stringify(b)} ${h}`)
  }
  let b, h = await since(async () => { b = await go(bad + '/', 'site.blocked') })
  check('refuses to open a site not on the list', b?.host === 'bad.localhost' && !h.some((x) => x.startsWith('bad.')), h)
  b = await go(`http://good.localhost.evil.localhost:${SITE_PORT}/`, 'site.blocked'); check('refuses a look-alike', b?.host === 'good.localhost.evil.localhost', JSON.stringify(b))

  h = await since(async () => { await go(good + '/frame', 'site.page', at('/frame')); await wait(900) })
  check('blocks a page inside a page', h.some((x) => x.startsWith('good.localhost /inside')) && !h.some((x) => x.startsWith('bad.')), h)
  p = await go(good + '/popup-good', 'site.page', at('/two')); check('an allowed new window opens in the same place', p, JSON.stringify(seen.slice(-6)))

  await go(good + '/', 'site.page', at('/')); await go(good + '/two', 'site.page', at('/two'))
  let e = event('site.page', at('/')); W.send('site.back'); p = await e; check('goes back', p?.forward === true, JSON.stringify(p))
  e = event('site.page', at('/two')); W.send('site.forward'); check('goes forward', await e)

  h = await since(async () => { W.send('site.show', { on: false }); await wait(200); const e = event('site.page', at('/two')); open(good + '/two'); check('shows the same page again', await e); await wait(300) })
  check('without loading it again', !h.includes('good.localhost /two'), h)

  h = await since(async () => { const n = (await hits()).length; await go(good + '/asks', 'site.page', at('/asks')); for (let i = 0; i < 40 && (await hits()).slice(n).filter((x) => x.includes('/says')).length < 5; i++) await wait(200) })
  for (const what of ['camera', 'microphone', 'location', 'notifications']) check(`refuses the ${what}`, h.includes(`good.localhost /says?${what}=no`), h)
  check('websites do not see the contract', h.includes('good.localhost /says?bridge=no'), h)
  await go(good + '/download'); await wait(600) // the test looks in the download folder afterwards

  for (const [where, url] of [['a page', '/box'], ['a page inside a page', '/box-frame']]) {
    let t = event('site.typing', (d) => d.on); open(good + url); check(`says when a text box in ${where} is used`, await t)
    h = await since(async () => { W.send('site.type', { text: 'caxt' }); await wait(150); W.send('site.key', { key: 'back' }); W.send('site.key', { key: 'back' }); W.send('site.type', { text: 't!' }); await wait(150); W.send('site.key', { key: 'enter' }); await wait(600) })
    check(`types into ${where}`, h.includes('good.localhost /said?cat!'), h)
  }
  const dead = await go(`http://good.localhost:1/`, 'site.failed'); check('says when a page cannot load', dead)
  await go(good + '/beat', 'site.page', at('/beat')); await wait(500)
  W.send('site.close'); await wait(400); h = await since(() => wait(900)); check('closing ends the website', !h.length, h)
  const media = (m) => navigator.mediaDevices.getUserMedia(m).then((s) => { s.getTracks().forEach((t) => t.stop()); return 'yes' }, () => 'no')
  check('keeps the microphone shut for IchuOs while it is switched off', await media({ audio: true }) === 'no')
  await fetch('/mic-on')
  check('opens it when the parent switches it on', await media({ audio: true }) === 'yes')
  check('but not the camera with it', await media({ video: true }) === 'no' && await media({ audio: true, video: true }) === 'no')
  const inside = new Promise((r) => addEventListener('message', (e) => r(e.data), { once: true })), f = document.createElement('iframe')
  f.setAttribute('sandbox', 'allow-scripts'); f.allow = 'microphone'; f.src = '/boxed'; document.body.append(f)
  check('and never for an app in its box', await inside === 'mic no', await inside); f.remove()
  await fetch('/mic-off')

  await fetch('/sites-off'); h = await since(async () => { b = await go(good + '/', 'site.blocked') })
  check('follows a change to the list', b && !h.some((x) => x.startsWith('good.')), h)
  await fetch('/sites-down'); b = await go(good + '/', 'site.blocked'); check('allows nothing when the list cannot be read', b)
}
run().catch((e) => check('the test itself ran to the end', false, e.stack)).then(() => fetch('/done', { method: 'POST', body: JSON.stringify(checks) }))
