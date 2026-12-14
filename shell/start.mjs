// Opens the IchuOs window with the engine named in engine.json.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export async function load(name) {
  const file = path.join(import.meta.dirname, 'engines', name, 'launch.mjs')
  if (!/^[a-z0-9-]+$/.test(name) || !existsSync(file)) throw new Error(`There is no window engine called "${name}".`)
  const engine = await import(pathToFileURL(file))
  await engine.prepare()
  return engine.command()
}

if (import.meta.main) {
  const { engine } = JSON.parse(readFileSync(path.join(import.meta.dirname, 'engine.json'), 'utf8'))
  const { file, args } = await load(engine)
  const child = spawn(file, args, { detached: true, stdio: 'ignore' })
  child.on('error', (e) => { console.error(`  The window did not open: ${e.message}`); process.exitCode = 1 })
  child.unref()
}
