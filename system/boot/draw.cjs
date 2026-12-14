// Draws the pictures of the start screen. Run with the window's Electron, only when the look changes:
//   shell/engines/electron/node_modules/electron/dist/electron system/boot/draw.cjs
// Everything is on one page of 1600 by 900, which plymouth and the splash both scale to cover the screen.
const { app, BrowserWindow } = require('electron'), fs = require('node:fs'), path = require('node:path')

const theme = path.join(__dirname, '../files/usr/share/plymouth/themes/ichuos'), font = path.join(__dirname, '../../app/web/kit/6/fonts/lexend.woff2')
const g = (i, a, b) => `<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const dunes = `<svg width="1600" height="900" viewBox="0 0 1600 900"><defs>${g('d1', '#ffc3a6', '#f58a7d')}${g('d2', '#ff9b7c', '#e0485f')}${g('d3', '#ff6f5e', '#b81f4c')}${g('d4', '#d42a50', '#6b0f3f')}</defs>
<path fill="url(#d1)" d="M0 560C260 500 430 440 660 500S1080 600 1280 520S1500 450 1600 470V900H0Z"/><path fill="url(#d2)" d="M0 650C180 560 420 540 640 610C900 690 1100 560 1300 560S1520 600 1600 620V900H0Z"/><path fill="#8f1c55" opacity=".3" d="M640 610C560 640 520 740 600 900H1100C980 780 900 680 640 610Z"/><path fill="url(#d3)" d="M0 700C240 760 520 720 800 660S1340 600 1600 740V900H0Z"/><path fill="url(#d4)" d="M0 800C300 720 620 800 900 820S1400 780 1600 830V900H0Z"/></svg>`
const part = { tile: '<rect y="6" width="200" height="194" rx="58" fill="#cfc8e6"/><rect width="200" height="190" rx="56" fill="#fff"/>', i: '<circle cx="59" cy="40" r="15" fill="#ffb400"/><rect x="46" y="59" width="26" height="36" rx="5" fill="#f0343c"/>', c: '<path d="M154.9 82.5A21 21 0 1 1 154.9 49.5" fill="none" stroke="#1c5fe0" stroke-width="20"/>', h: '<path d="M36 112h24v22h10a24 24 0 0 1 24 24v18H70v-16a5 5 0 0 0-5-5h-5v21H36Z" fill="#0aa58f"/>', u: '<path d="M110 126h24v21a7 7 0 0 0 14 0v-21h24v24a31 26 0 0 1-62 0Z" fill="#d6246a"/>' }
const logo = (s) => `<svg width="236" height="236" viewBox="0 0 200 200">${s}</svg>`
const DAY = 'linear-gradient(#1c4fc4,#6a78e0 34%,#ffa98f 64%,#ffe0bd 80%)', NIGHT = 'linear-gradient(#070a2c,#1b1c5c 48%,#5b3386 80%)'
const sun = '<div style="width:300px;height:300px;border-radius:50%;background:#ffd23f1f;display:grid;place-items:center"><div style="width:208px;height:208px;border-radius:50%;background:#ffd23f36;display:grid;place-items:center"><div style="width:136px;height:136px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fff3c4,#ffd23f 60%,#ffb01f)"></div></div></div>'
const bar = (b) => `<div style="width:540px;height:14px;border-radius:99px;background:${b}"></div>`, FILL = 'linear-gradient(90deg,#ff5a5f,#ffd23f,#5ff0ee)'
const say = (t) => `<div style="width:640px;height:44px;text-align:center;font:500 27px/44px Lexend;color:#fff;text-shadow:0 1px 10px #0009">${t}</div>`
const ART = { night: [40, 900, `<div style="width:40px;height:900px;background:${NIGHT}"></div>`], day: [40, 900, `<div style="width:40px;height:900px;background:${DAY}"></div>`], dunes: [1600, 900, dunes], sun: [300, 300, sun], track: [540, 14, bar('#ffffff47')], fill: [540, 14, bar(FILL)],
  ...Object.fromEntries(Object.entries(part).map(([k, v]) => [k, [236, 236, logo(v)]])), ...Object.fromEntries(['Waking up', 'Looking at the hardware', 'Checking the system', 'Getting your things', 'Ready'].map((t, i) => [`say${i}`, [640, 44, say(t)]])) }
// The last moment of the start screen, for the splash that stays until IchuOs is there.
const last = `<div style="position:relative;width:1600px;height:900px;background:${DAY}"><div style="position:absolute;left:1034px;top:48px">${sun}</div><div style="position:absolute">${dunes}</div><div style="position:absolute;left:682px;top:270px">${logo(Object.values(part).join(''))}</div><div style="position:absolute;left:530px;top:546px">${bar(FILL)}</div><div style="position:absolute;left:480px;top:578px">${say('Ready')}</div></div>`

app.commandLine.appendSwitch('force-device-scale-factor', '1')
app.whenReady().then(async () => {
  const b = new BrowserWindow({ width: 1600, height: 900, useContentSize: true, show: false, transparent: true, frame: false, webPreferences: { offscreen: true } })
  fs.mkdirSync(theme, { recursive: true })
  for (const [name, [w, h, html]] of Object.entries({ ...ART, last: [1600, 900, last] })) {
    await b.loadURL(`data:text/html;base64,${Buffer.from(`<style>@font-face{font-family:Lexend;font-weight:100 900;src:url(data:font/woff2;base64,${fs.readFileSync(font).toString('base64')})}html,body{margin:0;background:transparent;overflow:hidden}svg{display:block}</style>${html}`).toString('base64')}`)
    await b.webContents.executeJavaScript('document.fonts.load("500 27px Lexend").then(()=>0)')
    await new Promise((r) => setTimeout(r, 250))
    const shot = await b.webContents.capturePage({ x: 0, y: 0, width: w, height: h })
    if (name === 'last') { const s = shot.getSize(); if (s.width !== 1600 || s.height !== 900) throw new Error(`the picture is ${s.width} by ${s.height}`); fs.writeFileSync(path.join(__dirname, 'last.png'), shot.toPNG()) } else fs.writeFileSync(path.join(theme, `${name}.png`), shot.toPNG())
  }
  app.quit()
})
