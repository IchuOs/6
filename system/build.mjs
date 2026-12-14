// Makes the IchuOs system with Docker and shows how far it is.   node system/build.mjs [folder]
// The stick maker uses the same build(), with its own window.
import { spawn } from 'node:child_process'
import { createWriteStream, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.join(import.meta.dirname, '..'), FILE = 'system/Dockerfile', OUT = 'system/out'
export const LOG = path.join(root, 'system', 'build.log')
// What each part of the Dockerfile is for, in plain words
const WORDS = { window: 'Getting the window program', libs: 'Getting the listening parts', splash: 'Drawing the start screen', root: 'Putting the system together', maker: 'Packing it all into one file' }
const heavy = (what) => /^RUN/.test(what) ? 8 : 1 // a step that installs something takes far longer than a copy

/** How much work there is: every step in the Dockerfile. The same beginning (FROM) in two parts is done only once. */
export function total(text) {
  const seen = new Set()
  return text.split('\n').reduce((n, l) => {
    const [, what, rest = ''] = l.match(/^(FROM|RUN|COPY|ADD|WORKDIR)\s+(\S+)/) || []
    if (!what || (what === 'FROM' && (rest === 'scratch' || seen.has(rest)))) return n
    if (what === 'FROM') seen.add(rest)
    return n + heavy(what)
  }, 0)
}

/** Reads what Docker says and keeps count. say gets { done: 0 to 1, words }. */
export function counter(all, say) {
  const steps = new Map(); let rest = ''
  return (text) => {
    const lines = (rest + text).split('\n'); rest = lines.pop()
    for (const l of lines) {
      const [, id, stage, what] = l.match(/^#(\d+) \[(\S+)\s+\d+\/\d+\] (.*)/) || []
      if (id && !steps.has(id)) steps.set(id, { stage, size: heavy(what), done: false })
      const end = l.match(/^#(\d+) (?:DONE|CACHED)/)?.[1]
      if (steps.has(end)) steps.get(end).done = true
      if (/^#\d+ exporting/.test(l)) steps.saving = true
    }
    const list = [...steps.values()], n = list.filter((s) => s.done).reduce((a, s) => a + s.size, 0)
    const now = list.filter((s) => !s.done).sort((a, b) => b.size - a.size)[0]
    say({ done: Math.min(0.99, n / all), words: steps.saving ? 'Saving the file' : WORDS[now?.stage] || 'Getting ready' })
  }
}

/** Resolves to true when it worked. stop(kill) hands over a way to stop it. */
export const build = (say, stop = () => {}, out = OUT) => new Promise((ok) => {
  const log = createWriteStream(LOG), count = counter(total(readFileSync(path.join(root, FILE), 'utf8')), say)
  const p = spawn('docker', ['build', '--progress=plain', '-f', FILE, '--output', out, '.'], { cwd: root, windowsHide: true })
  stop(() => p.kill())
  const eat = (b) => { log.write(b); count(String(b)) }
  p.stdout.on('data', eat); p.stderr.on('data', eat)
  p.on('error', () => { log.end(); ok(false) })
  p.on('close', (code) => { log.end(); ok(code === 0) })
})

if (import.meta.main) {
  let at = { done: 0, words: 'Getting ready' }, shown = 0, n = 0
  const t0 = Date.now(), tty = process.stdout.isTTY, line = (s) => process.stdout.write(tty ? `\r\x1b[2K  ${s}` : `  ${s}\n`)
  const time = () => { const s = Math.round((Date.now() - t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
  const draw = () => {
    shown = Math.max(shown, at.done)
    const full = Math.round(shown * 28)
    line(`${'|/-\\'[n++ % 4]}  \x1b[33m${'█'.repeat(full)}\x1b[90m${'░'.repeat(28 - full)}\x1b[0m ${String(Math.floor(shown * 100)).padStart(3)}%  ${time()}  ${at.words}`)
  }
  if (tty) process.stdout.write('\x1b[?25l')
  const beat = setInterval(draw, tty ? 150 : 15000)
  const ok = await build((x) => { at = x }, undefined, process.argv[2])
  clearInterval(beat)
  if (ok) { at = { done: 1, words: 'Ready' }; draw() }
  if (tty) process.stdout.write('\x1b[?25h\n')
  if (!ok) console.log(`\n  It did not work. The last lines of ${path.relative(root, LOG)}:\n\n${readFileSync(LOG, 'utf8').trim().split('\n').slice(-12).map((l) => '  ' + l).join('\n')}`)
  process.exit(ok ? 0 : 1)
}
