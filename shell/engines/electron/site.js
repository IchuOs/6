// Runs beside every website, out of its reach. Tells the window when a text box is being used, so IchuOs can show its keyboard.
const { ipcRenderer } = require('electron')
const TEXT = /^(text|search|email|url|tel|password|number|)$/
let touch = false, on = false
const box = () => { // the focused text box, also inside web components
  let e = document.activeElement
  while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement
  return e && !e.readOnly && !e.disabled && (e.isContentEditable || e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && TEXT.test(e.getAttribute('type')?.toLowerCase() ?? ''))) ? e : null
}
const say = (now) => { if (now || on) { on = now; ipcRenderer.send('ichu-typing', { on, touch }) } }
addEventListener('pointerdown', (e) => { if (e.isTrusted) touch = e.pointerType !== 'mouse' }, true)
addEventListener('pointerup', (e) => { if (e.isTrusted) setTimeout(() => say(!!box()), 60) }, true)
addEventListener('focusin', () => setTimeout(() => say(!!box()), 60), true)
addEventListener('focusout', () => setTimeout(() => { if (!box()) say(false) }, 120), true)
addEventListener('resize', () => setTimeout(() => on && box()?.scrollIntoView({ block: 'nearest' }), 60))
