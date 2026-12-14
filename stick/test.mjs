// The stick maker's rules, without a stick.   node --test stick/test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { closeSync, ftruncateSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { counter, total } from '../system/build.mjs'
import { MARK, choose, drives, mark, shell } from './sticks.mjs'
import { pour } from './write.mjs'

const MB = 1 << 20, d = mkdtempSync(path.join(os.tmpdir(), 'ichu-stick-test-'))
test.after(() => rmSync(d, { recursive: true, force: true }))
const disk = (o) => ({ n: 2, name: 'Ultra', bus: 'USB', size: 31e9, boot: false, system: false, locked: false, id: 'a', serial: '1', path: 'p', letters: ['E'], ...o })
const image = path.join(d, 'image'); writeFileSync(image, randomBytes(21 * MB))
const stick = (name, mb = 40) => { const f = path.join(d, name), h = openSync(f, 'w'); ftruncateSync(h, mb * MB); closeSync(h); return f }

test('only USB sticks of a sensible size can be chosen', () => {
  const l = choose([disk({ n: 0, bus: 'NVMe', size: 2e12, boot: true, system: true, letters: ['C'] }), disk({ n: 1, bus: 'SATA' }), disk({}), disk({ n: 3, size: 8e9 }), disk({ n: 4, size: 2e12 }), disk({ n: 5, boot: true }), disk({ n: 6, letters: ['C'] }), disk({ n: 7, locked: true }), disk({ n: 8, size: 0 })])
  assert.deepEqual(l.map((x) => [x.n, x.why]), [[2, ''], [3, 'small'], [4, 'big'], [5, 'windows'], [6, 'windows'], [7, 'locked']])
  assert.notEqual(choose([disk({})])[0].mark, choose([disk({ serial: '2' })])[0].mark)
})

test('every byte arrives, and the rest of the stick is left alone', async () => {
  const f = stick('a'), steps = new Set()
  await pour(image, f, (s) => steps.add(s))
  const got = readFileSync(f)
  assert.ok(got.subarray(0, 21 * MB).equals(readFileSync(image)))
  assert.ok(got.subarray(21 * MB).every((x) => !x))
  assert.deepEqual([...steps], ['write', 'check', 'start'])
})

test('stopped halfway, it does not look like a finished stick', async () => {
  const f = stick('b'); let n = 0
  await assert.rejects(pour(image, f, () => {}, () => ++n > 3), /stopped it/)
  const got = readFileSync(f)
  assert.ok(got.subarray(0, MB).every((x) => !x))
  assert.ok(got.subarray(MB, 2 * MB).some((x) => x))
})

test('a damaged file is refused before anything is written', async () => {
  const bad = path.join(d, 'bad'); writeFileSync(bad, randomBytes(1000))
  await assert.rejects(pour(bad, stick('c'), () => {}), /damaged/)
})

test('the writer reports through its file, and refuses a drive that is not the chosen stick', () => {
  const state = path.join(d, 'state.json'), job = path.join(d, 'job')
  const run = (o, ...more) => {
    writeFileSync(job, JSON.stringify({ image, ...o }))
    spawnSync(process.execPath, [path.join(import.meta.dirname, 'write.mjs'), job, ...more])
    return JSON.parse(readFileSync(state, 'utf8'))
  }
  assert.equal(run({}, '--into', stick('e')).step, 'ready')
  assert.equal(run({}, '--into', '\\\\.\\PhysicalDrive99').step, 'trouble')
  if (process.platform === 'win32') { const s = run({ n: 0, mark: 'x' }); assert.equal(s.step, 'trouble'); assert.match(s.say, /not the same stick/) }
})

test('Windows works out the same mark, so the last look before erasing compares the same drive', { skip: process.platform !== 'win32' }, async () => {
  const [one] = await drives() // only looked at
  assert.equal((await shell(`$d=Get-Disk -Number ${Number(one.n)};${MARK}$m`)).trim(), mark(one))
})

test('the bar counts the steps Docker really did', () => {
  const file = 'FROM a AS root\nRUN x\nFROM a AS maker\nCOPY y /\nFROM scratch\nCOPY z /\n', seen = []
  assert.equal(total(file), 11)
  const eat = counter(total(file), (x) => seen.push(x))
  eat('#1 [internal] load\n#1 DONE 0.0s\n#2 [root 1/2] FROM a\n#2 DO'); eat('NE 0.1s\n#3 [root 2/2] RUN x\n'); eat('#3 12.0 DONE talking\n')
  assert.deepEqual(seen.at(-1), { done: 1 / 11, words: 'Putting the system together' })
  eat('#3 DONE 60s\n#4 [maker 2/2] COPY y /\n#4 CACHED\n#5 [stage-2 1/1] COPY z /\n#5 DONE 0s\n#6 exporting to client\n')
  assert.deepEqual(seen.at(-1), { done: .99, words: 'Saving the file' })
})
