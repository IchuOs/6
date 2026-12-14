// Makes the stick maker ready to download: one folder with everything in it, so nobody needs Docker or Node.js.
//   node stick/pack.mjs          makes stick/out/IchuOs-Stick-Maker.zip (Windows, 64-bit)
import { execFileSync, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { load } from '../shell/start.mjs'

const here = import.meta.dirname, root = path.join(here, '..'), out = path.join(here, 'out'), NAME = 'IchuOs Stick Maker', dir = path.join(out, NAME), zip = path.join(out, 'IchuOs-Stick-Maker.zip')
const text = (f) => readFileSync(path.join(root, f), 'utf8').trim(), os = text('app/claude_apps.py').match(/^OS = "([\d.]+)"/m)[1]

if (!existsSync(path.join(root, 'system/out/version')) || text('system/out/version') !== text('system/version')) {
  console.log('  First the system is made.')
  execFileSync(process.execPath, [path.join(root, 'system/build.mjs')], { stdio: 'inherit' })
}
const { file } = await load('electron')
if (!existsSync(path.join(here, 'node_modules'))) execSync('npm ci --no-audit --no-fund', { cwd: here, stdio: 'inherit' })
const { NtExecutable, NtExecutableResource, Data, Resource } = await import('resedit')

console.log('  Putting everything in one folder.')
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
cpSync(path.dirname(file), dir, { recursive: true, filter: (f) => !/[\\/]locales[\\/](?!en-US\.pak)/.test(f) && !/default_app\.asar$/.test(f) })
const put = (f) => cpSync(path.join(root, f), path.join(dir, 'resources/app', f), { recursive: true })
for (const f of ['main.cjs', 'preload.cjs', 'page.html', 'page.css', 'page.js', 'art.js', 'sticks.mjs', 'write.mjs']) put(`stick/${f}`)
for (const f of ['system/build.mjs', 'system/version', 'system/out/version', 'system/out/ichuos.img', 'app/claude_apps.py', 'app/web/kit/6/fonts/lexend.woff2', 'shell/engines/electron/icon.png']) put(f)
writeFileSync(path.join(dir, 'resources/app/package.json'), JSON.stringify({ name: 'ichuos-stick-maker', productName: NAME, version: os, main: 'stick/main.cjs' }))
writeFileSync(path.join(dir, 'READ ME.txt'), [`IchuOs ${os} stick maker`, '', 'Double-click "IchuOs Stick Maker". It makes a USB stick that starts a laptop with IchuOs.', 'Windows may say it protected your PC, because the program is not signed. Choose More info, then Run anyway.', '', 'The whole guide: https://github.com/IchuOs/6/blob/main/docs/wiki/Install-on-a-computer.md', '', 'The system on the stick is Debian 13 with IchuOs on top. The source of the Debian parts is at https://snapshot.debian.org.', ''].join('\r\n'))

// Its own name and picture, instead of those of the window program
const old = path.join(dir, path.basename(file)), exe = NtExecutable.from(readFileSync(old), { ignoreCert: true }), res = NtExecutableResource.from(exe)
const png = readFileSync(path.join(root, 'shell/engines/electron/icon.png')), side = png.readUInt32BE(16), ico = Buffer.alloc(22)
ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4); ico[6] = ico[7] = side >= 256 ? 0 : side; ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(png.length, 14); ico.writeUInt32LE(22, 18)
for (const g of Resource.IconGroupEntry.fromEntries(res.entries)) Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, Data.IconFile.from(Buffer.concat([ico, png])).icons.map((i) => i.data))
const [v] = Resource.VersionInfo.fromEntries(res.entries), [a, b, c] = os.split('.').map(Number)
v.setFileVersion(a, b, c, 0); v.setProductVersion(a, b, c, 0)
for (const l of v.getAllLanguagesForStringValues()) v.setStringValues(l, { FileDescription: NAME, ProductName: NAME, CompanyName: 'IchuOs', InternalName: NAME, OriginalFilename: `${NAME}.exe`, LegalCopyright: '' })
v.outputToResourceEntries(res.entries); res.outputResource(exe)
writeFileSync(old, Buffer.from(exe.generate())); renameSync(old, path.join(dir, `${NAME}.exe`))

console.log('  Packing it. This takes a minute.')
execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', out, NAME], { stdio: 'inherit' })
const sum = createHash('sha256'); for await (const x of createReadStream(zip)) sum.update(x)
const hex = sum.digest('hex'); writeFileSync(zip + '.sha256', `${hex}  ${path.basename(zip)}\n`)
console.log(`  ${zip}\n  ${(statSync(zip).size / 1e6).toFixed(0)} MB, IchuOs ${os}, system ${text('system/version')}, ${readdirSync(dir).length} things in the folder\n  ${hex}`)
