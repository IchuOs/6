// Sends docs/wiki to the wiki of this repository on GitHub.   node docs/wiki.mjs
// The very first page has to be made by hand: open the Wiki tab on GitHub and press "Create the first page", then "Save page".
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const here = path.join(import.meta.dirname, 'wiki'), tmp = mkdtempSync(path.join(os.tmpdir(), 'ichuos-wiki-'))
try {
  const home = git(import.meta.dirname, 'remote', 'get-url', 'origin').replace(/(\.git)?$/, '.wiki.git')
  try { git(tmp, 'clone', '-q', home, '.') } catch { console.error('\n  GitHub has no wiki here yet. Open the Wiki tab, press "Create the first page", then "Save page", and run this again.\n'); process.exit(1) }
  for (const k of ['user.name', 'user.email']) git(tmp, 'config', k, git(import.meta.dirname, 'config', k))
  for (const f of readdirSync(tmp)) if (f !== '.git') rmSync(path.join(tmp, f), { recursive: true })
  cpSync(here, tmp, { recursive: true })
  git(tmp, 'add', '-A')
  if (!git(tmp, 'status', '--short')) console.log('The wiki is up to date.')
  else { git(tmp, 'commit', '-q', '-m', 'Update from docs/wiki'); git(tmp, 'push', '-q'); console.log('The wiki is updated.') }
} finally { rmSync(tmp, { recursive: true, force: true }) }
