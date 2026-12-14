// How to install and start this engine. start.mjs and the contract test use it.
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const pack = path.join(here, 'node_modules', 'electron')
const program = path.join(pack, 'dist', { win32: 'electron.exe', darwin: 'Electron.app/Contents/MacOS/Electron' }[process.platform] ?? 'electron')
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))

export function prepare() {
  const want = json(path.join(here, 'package.json')).devDependencies.electron
  const file = path.join(pack, 'package.json')
  if (!existsSync(file) || json(file).version !== want) {
    console.log('  Getting the IchuOs window ready. This happens only once.')
    execSync('npm ci --no-audit --no-fund', { cwd: here, stdio: 'inherit' })
  }
  if (!existsSync(program)) {
    console.log('  Downloading the window program. This happens only once.')
    execFileSync(process.execPath, [path.join(pack, 'install.js')], { cwd: here, stdio: 'inherit' })
  }
}

export const command = () => ({ file: program, args: [here] })
