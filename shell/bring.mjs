// Brings the parts of the AppStore that come with IchuOs into app/: the shared kit, the sealed list, and the starter apps in app/starter/list.json.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'

const root = path.join(import.meta.dirname, '..'), from = path.join(root, 'AppStore'), to = path.join(root, 'app/starter')

export function bring() {
  if (!existsSync(path.join(from, 'store/catalog.json'))) return
  cpSync(path.join(from, 'kit'), path.join(root, 'app/web/kit'), { recursive: true })
  const list = JSON.parse(JSON.parse(readFileSync(path.join(from, 'store/catalog.json'), 'utf8')).data)
  const files = JSON.parse(readFileSync(path.join(to, 'list.json'), 'utf8')).map((id) => list.apps.find((a) => a.id === id)?.versions[0].file).filter(Boolean)
  mkdirSync(path.join(to, 'packages'), { recursive: true })
  for (const f of readdirSync(path.join(to, 'packages'))) if (!files.includes(`packages/${f}`)) rmSync(path.join(to, 'packages', f))
  for (const f of ['catalog.json', ...files]) cpSync(path.join(from, 'store', f), path.join(to, f))
}
if (import.meta.main) bring()
