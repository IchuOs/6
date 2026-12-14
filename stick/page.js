const $ = (q) => document.querySelector(q), all = (q) => document.querySelectorAll(q), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const gb = (n) => `${n / 1e9 >= 10 ? Math.round(n / 1e9) : (n / 1e9).toFixed(1)} GB`, svg = (c, html) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); if (c) g.setAttribute('class', c); g.innerHTML = html; return g }
const inWindows = (s) => s.letters.map((l) => esc(l) + ':').join(' and ')
let stick = null, timer = 0, sun = 0, want = 0, page = -1
$('#stars').innerHTML = Array.from({ length: 70 }, (_, i) => `<circle cx="${i * 197 % 1160}" cy="${i * 131 % 520}" r="${1 + i % 3 * .6}" opacity="${.35 + i % 5 * .13}"/>`).join('')
// The sun stands for how far it is. It slides there, so a jump in the numbers is not a jump in the sky.
const paint = () => { $('#sun').setAttribute('transform', `translate(${60 + 900 * sun} ${700 - 570 * Math.sin(sun * Math.PI / 2)})`); $('#day').style.opacity = Math.min(1, sun * 1.15); $('#stars').style.opacity = 1 - Math.min(1, sun * 2) }
const slide = () => { if (Math.abs(want - sun) > .0005) { sun += (want - sun) * (calm ? 1 : .05); paint() } requestAnimationFrame(slide) }
paint(); slide()

const put = (n, html, cls = '') => { clearInterval(timer); page++; document.body.className = cls; $('#in').innerHTML = `<section>${html}</section><div class="dots" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>` }
const every = (ms, f) => { // f runs again and again while this page is open, never twice at once
  const p = page; let busy = false
  const run = async () => { if (busy || p !== page) return; busy = true; try { await f() } catch (e) { console.error(e) } busy = false }
  timer = setInterval(run, ms); run()
}

const GO = {
  async hello() {
    want = .04
    const f = await ask('file')
    put(0, `<div class="two"><div>${MARK}<h1>Make an IchuOs stick</h1><p>Plug it into a laptop and the laptop becomes IchuOs. Try it from the stick, or put it on that laptop for good, even when there is nothing on it at all.</p><div class="row"><button class="b" data-g="${f.ready ? 'plug' : 'make'}">Start</button></div><small>${f.ready ? `IchuOs ${esc(f.os)} is ready, ${gb(f.size)}.` : `First, IchuOs ${esc(f.os)} is made on this PC. That takes 5 to 20 minutes.`} This PC stays as it is.</small></div>${BOT}</div>`)
  },
  make() {
    want = .12
    put(0, `<div class="two"><div><h1 id="w">Waking up Docker</h1><div class="bar busy"><i></i></div><p id="l">This is needed once for each version. You can do something else meanwhile.</p></div>${BOT}</div>`)
    ask('make'); let most = 0
    every(1000, async () => {
      const m = await ask('making'); if (!m || !$('#w')) return
      if (m.step === 'ready') return GO.plug()
      if (m.step === 'trouble') { await ask('again'); return GO.trouble(m.say, 'make') }
      if (m.step === 'build') { $('.bar').classList.remove('busy'); $('.bar').style.setProperty('--q', most = Math.max(most, m.done)); $('#w').textContent = `Making IchuOs, ${Math.floor(most * 100)}%`; $('#l').textContent = `${m.words || 'Getting ready'}. ${Math.floor(m.secs / 60)}:${String(m.secs % 60).padStart(2, '0')} so far. You can do something else meanwhile.` }
    })
  },
  plug() {
    want = .16
    put(1, `<div class="two"><div><h1 id="w">Plug in a USB stick</h1><p>16 GB or bigger. Everything on it will be erased, so take one that may be empty.</p><div id="list"></div><div class="row"><button class="b" data-g="sure" disabled id="n">Next</button><button class="b alt" data-g="hello">Back</button></div></div><div class="art in">${STICK}</div></div>`)
    const WHY = { small: 'Too small. It needs 16 GB', big: 'Very big. This may be a backup drive, so it is left alone', locked: 'It is locked. Is there a little switch on its side?', windows: 'Windows itself is on this one' }
    let was = null
    every(1800, async () => {
      const found = await ask('sticks'), now = JSON.stringify(found); if (!$('#list') || now === was) return; was = now
      const ok = found.filter((x) => !x.why)
      stick = ok.find((x) => x.mark === stick?.mark) || (ok.length === 1 ? ok[0] : null)
      $('#w').textContent = !found.length ? 'Plug in a USB stick' : !ok.length ? 'This one cannot be used' : ok.length > 1 ? 'Which stick?' : 'Found your stick'
      $('.art').classList.toggle('here', ok.length > 0)
      $('#list').innerHTML = found.slice(0, 4).map((x) => `<button class="d" data-m="${esc(x.mark)}" aria-pressed="${x.mark === stick?.mark}"${x.why ? ' disabled' : ''}>${SMALLSTICK}<span><b>${esc(x.name || 'USB stick')}, ${gb(x.size)}</b><small>${x.why ? WHY[x.why] : x.letters.length ? `In Windows this is ${inWindows(x)}` : 'Ready to use'}</small></span><i>${TICK}</i></button>`).join('')
      $('#n').disabled = !stick
      for (const b of all('[data-m]')) b.onclick = () => { stick = ok.find((x) => x.mark === b.dataset.m); all('[data-m]').forEach((y) => y.setAttribute('aria-pressed', y === b)); $('#n').disabled = false }
    })
  },
  sure() {
    put(2, `<div class="one"><h1>This erases the stick</h1><p>Everything on <b>${esc(stick.name || 'the USB stick')}, ${gb(stick.size)}</b>${stick.letters.length ? ` (in Windows ${inWindows(stick)})` : ''} will be gone for good.</p><p>After you hold the button, Windows asks if PowerShell may change your PC. Choose <b>Yes</b>.</p><button class="agree" role="checkbox" aria-checked="false"><i>${TICK}</i>There is nothing on it that I want to keep</button><div class="row"><button class="b hold" disabled><i></i><span>Hold to erase and make it</span></button><button class="b alt" data-g="plug">Back</button></div></div>`, 'hot')
    const h = $('.hold'), a = $('.agree'); let raf = 0
    a.onclick = () => { const on = a.getAttribute('aria-checked') !== 'true'; a.setAttribute('aria-checked', on); h.disabled = !on }
    const off = () => { cancelAnimationFrame(raf); raf = 0; h.style.setProperty('--h', 0) }
    const on = () => {
      if (h.disabled || raf) return
      const t0 = performance.now(), f = (t) => { const p = (t - t0) / 1800; h.style.setProperty('--h', Math.max(0, Math.min(1, p))); if (p >= 1) { h.disabled = true; return GO.write() } raf = requestAnimationFrame(f) }
      raf = requestAnimationFrame(f)
    }
    h.onpointerdown = on; h.onpointerup = h.onpointerleave = h.onpointercancel = h.onblur = off
    h.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); on() } }; h.onkeyup = off
  },
  write() {
    put(3, `<div class="two"><div><div class="pct">0%</div><h2 id="w">Waiting for your yes</h2><div class="bar"><i></i></div><p id="l">Windows asks if PowerShell may change your PC. Choose Yes.</p></div><div class="art">${STICK}</div></div>`)
    const WORDS = { ask: 'Waiting for your yes', room: 'Making the stick empty', write: 'Filling it with toy blocks', check: 'Checking every block', start: 'Teaching it to start', ready: 'Ready' }
    let p = 0, t0 = 0, seen = 0, drop = 0, speed = 0
    ask('go', stick)
    const rain = calm ? 0 : setInterval(() => { // blocks fall only while something is really being written
      if (!$('#rain')) return clearInterval(rain)
      if (!speed) return
      const g = svg('drop', block('ichu'[drop % 4], .42)); g.style.setProperty('--x', `${112 + drop++ * 47 % 76}px`); g.onanimationend = () => g.remove(); $('#rain').append(g)
    }, 420)
    every(400, async () => {
      const s = await ask('state'); if (!$('.pct') || !s.step) return
      if (s.step === 'trouble') { clearInterval(rain); return GO.trouble(s.say, 'plug') }
      speed = s.step === 'write' ? s.speed : 0
      if (s.step === 'write' || s.step === 'check') { t0 ||= Date.now(); p = Math.max(p, s.step === 'write' ? s.done * .75 : .75 + s.done * .24) }
      if (s.step === 'ready') p = 1
      want = .16 + p * .8
      $('.pct').textContent = Math.floor(p * 100) + '%'; $('.bar').style.setProperty('--q', p); $('#juiced').style.transform = `translateY(${(1 - p) * 290}px)`; $('#w').textContent = WORDS[s.step]
      const left = p > .04 ? (Date.now() - t0) / p * (1 - p) / 6e4 : 0, mb = s.speed ? `${Math.round(s.speed / 1e6)} MB a second. ` : ''
      if (s.step !== 'ask') $('#l').textContent = s.step === 'ready' ? '' : left > .7 ? `${mb}About ${Math.ceil(left)} ${Math.ceil(left) > 1 ? 'minutes' : 'minute'} left. Leave the stick in.` : `${mb}${p > .5 ? 'Almost there. ' : ''}Leave the stick in.`
      ;['h', 'u', 'i', 'c'].forEach((k, i) => { if (p >= .1 + i * .2 && i >= seen) { seen = i + 1; const g = svg('', `<g class="land">${block(k, 1.1)}</g>`); g.setAttribute('transform', `translate(${i % 2 ? 203 : 97} ${i < 2 ? 380 : 276})`); $('#pile').append(g) } })
      if (s.step === 'ready') { clearInterval(timer); clearInterval(rain); setTimeout(GO.done, 1500) }
    })
  },
  done() {
    want = 1
    const K = { Lenovo: ['F12', 'Or press the little Novo button next to the power button.'], HP: ['F9', 'Or Esc first, then F9.'], Dell: ['F12', 'A list appears.'], Acer: ['F12', 'Nothing happens? Press F2 and switch on “F12 Boot Menu” first.'], Asus: ['Esc', 'Or F8.'], Other: ['F12', 'Or Esc, F9 or F11. Most laptops show the key for a second.'] }
    put(4, `${calm ? '' : Array.from({ length: 24 }, (_, i) => `<i class="bit" style="left:${i * 41 % 100}%;background:${['#ffd23f', '#f0343c', '#5ff0ee', '#8f7bff', '#ff8fb7'][i % 5]};animation-delay:-${i * .37 % 3}s"></i>`).join('')}<div class="two"><div><h1>Your stick is ready</h1><ol class="how"><li><span><b>Plug it into the laptop</b>Switch the laptop off first. One without any system on it is fine too.</span></li><li><span><b>Switch on and keep tapping <kbd id="key"></kbd></b><span id="kt"></span></span></li><li><span><b>Choose the stick in the list</b>It is called USB, UEFI or the name of its maker. Then the sun rises.</span></li></ol><div class="seg" role="group" aria-label="Who made the laptop">${Object.keys(K).map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div><div class="row"><button class="b" data-g="quit">Done</button><button class="b alt" data-g="plug">Make another</button></div><small>Does Windows ask to format the stick? Choose Cancel. Windows cannot read it, and that is fine.</small></div><div class="art">${LAP}</div></div>`)
    const show = (k) => { $('#key').textContent = K[k][0]; $('#kt').textContent = K[k][1]; all('[data-k]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)) }
    show('Lenovo'); for (const b of all('[data-k]')) b.onclick = () => show(b.dataset.k)
  },
  trouble(say, back) { want = .1; put(-1, `<div class="two"><div><h1>It stopped</h1><p>${esc(say)}</p><div class="row"><button class="b" data-g="${back}">Try again</button></div></div>${BOT}</div>`, 'hot') },
  quit() { ask('quit') },
}
document.onclick = (e) => { const b = e.target.closest('[data-g]'); if (b && !b.disabled) GO[b.dataset.g]() }
GO.hello()
