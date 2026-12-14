// Opens the stick maker, in the same window program as IchuOs.
import { spawn } from 'node:child_process'
import path from 'node:path'
import { load } from '../shell/start.mjs'

const { file } = await load('electron')
const env = { ...process.env, ICHU_NODE: process.execPath }
delete env.ELECTRON_RUN_AS_NODE
const child = spawn(file, [path.join(import.meta.dirname, 'main.cjs'), ...process.argv.slice(2)], { detached: true, stdio: 'ignore', env })
child.on('error', (e) => { console.error(`  The window did not open: ${e.message}`); process.exitCode = 1 })
child.unref()
