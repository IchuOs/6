// Puts the system on the stick. Started with a yes from Windows (UAC), because only an administrator may write to a whole drive.
//   node write.mjs <job.json>               { n, mark, image }
//   node write.mjs <job.json> --into <file>  writes into an ordinary file, for tests. Not a word in the job, so nobody can slip it in.
// How far it is goes into state.json next to the job, and a file called stop there stops it. The very first part goes last, so a stick that was not finished never looks finished.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { open } from 'node:fs/promises'
import path from 'node:path'
import { MARK, shell, sticks } from './sticks.mjs'

const MB = 1 << 20, STEP = 4 * MB
class Trouble extends Error {}

export async function pour(image, target, say, stopped = () => false) {
  const from = await open(image, 'r'), size = (await from.stat()).size
  if (size < 8 * MB || size % 4096) { await from.close(); throw new Trouble('The IchuOs file is damaged. Make it again.') }
  let to
  const buf = Buffer.allocUnsafeSlow(STEP)
  const full = async (h, at, n) => { let got = 0; while (got < n) { const r = await h.read(buf, got, n - got, at + got); if (!r.bytesRead) break; got += r.bytesRead } return got }
  const each = async (a, b, f) => {
    for (let at = a; at < b; at += STEP) {
      if (stopped()) throw new Trouble('You stopped it. The stick is empty now and can be used again.')
      await f(at, Math.min(STEP, b - at))
    }
  }
  const put = async (at, n, sum) => {
    if (await full(from, at, n) !== n) throw new Trouble('The IchuOs file could not be read.')
    sum.update(buf.subarray(0, n))
    if ((await to.write(buf, 0, n, at)).bytesWritten !== n) throw new Trouble('The stick did not take what was written.')
  }
  const same = async (a, b, sum, tell = () => {}) => {
    const got = createHash('sha256')
    await each(a, b, async (at, n) => { if (await full(to, at, n) !== n) throw new Trouble('The stick could not be read back.'); got.update(buf.subarray(0, n)); tell(at + n) })
    if (got.digest('hex') !== sum) throw new Trouble('The stick did not keep what was written. It may be worn out, so try another one.')
  }
  const speed = (t0, n) => n / Math.max(0.5, (Date.now() - t0) / 1000)
  try {
    to = await open(target, 'r+')
    const rest = createHash('sha256'), head = createHash('sha256'), t0 = Date.now()
    await each(MB, size, async (at, n) => { await put(at, n, rest); say('write', (at + n) / size, speed(t0, at + n)) })
    await to.sync().catch(() => {}) // Windows does not always allow this on a whole drive; reading back is the real check
    const t1 = Date.now()
    await same(MB, size, rest.digest('hex'), (at) => say('check', at / size, speed(t1, at)))
    say('start', 1, 0)
    await put(0, MB, head); await to.sync().catch(() => {})
    await same(0, MB, head.digest('hex'))
  } finally { await from.close(); await to?.close().catch(() => {}) }
}

if (import.meta.main) {
  const job = JSON.parse(readFileSync(process.argv[2], 'utf8')), near = (f) => path.join(path.dirname(process.argv[2]), f), state = near('state.json')
  const file = process.argv[3] === '--into' && !/^[\\/]{2}/.test(process.argv[4]) ? process.argv[4] : '', stopped = () => existsSync(near('stop'))
  let last = 0
  const put = (o) => { writeFileSync(state + '.new', JSON.stringify(o)); try { renameSync(state + '.new', state) } catch { /* it is being read; the next one gets through */ } }
  const say = (step, done, speed) => { if (Date.now() - last > 250 || done === 1) { last = Date.now(); put({ step, done, speed }) } }
  const end = async (o) => { for (let i = 0; i < 20; i++) { put(o); try { if (JSON.parse(readFileSync(state, 'utf8')).step === o.step) return } catch { /* again */ } await new Promise((r) => setTimeout(r, 100)) } }
  try {
    say('room', 0, 0)
    let target = file
    if (!target) {
      const s = (await sticks()).find((x) => x.n === job.n), n = Number(s?.n), mark = String(job.mark).replace(/[^0-9a-f]/g, '')
      if (!s || s.mark !== job.mark) throw new Trouble('That is not the same stick any more. Choose it again.')
      if (s.why) throw new Trouble('This drive cannot be used.')
      if (stopped()) throw new Trouble('You stopped it. Nothing was changed.')
      // The same look at the stick once more, in the same breath as the erasing
      await shell(`$ErrorActionPreference='Stop';$d=Get-Disk -Number ${n};${MARK}if($m -ne '${mark}' -or $d.BusType -ne 'USB' -or $d.IsBoot -or $d.IsSystem){throw 'no'};if($d.PartitionStyle -ne 'RAW'){Clear-Disk -Number ${n} -RemoveData -RemoveOEM -Confirm:$false}`, 120000)
        .catch(() => { throw new Trouble('Windows is still using the stick. Close its windows and files, then try again.') })
      target = `\\\\.\\PhysicalDrive${n}`
    }
    await pour(job.image, target, say, stopped)
    if (!file) await shell('Update-HostStorageCache').catch(() => {})
    await end({ step: 'ready', done: 1 })
  } catch (e) {
    await end({ step: 'trouble', say: e instanceof Trouble ? e.message : `The stick could not be written (${e.code || 'unknown'}). Pull it out, plug it in again and try once more.` })
    process.exitCode = 1
  }
}
