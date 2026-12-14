// Which USB sticks are there, and which of them may be used. The window asks this to show them, and the writer asks it again right before it erases.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'

export const SMALL = 14e9, BIG = 300e9 // a "16 GB" stick is a little under 16e9; anything very big is more likely somebody's backup drive
const ASK = `$ErrorActionPreference='Stop'
$l=@{}; Get-Partition -ErrorAction SilentlyContinue | Where-Object DriveLetter | ForEach-Object { $l[[int]$_.DiskNumber] += @([string]$_.DriveLetter) }
ConvertTo-Json -Compress -InputObject @(Get-Disk | ForEach-Object { [pscustomobject]@{ n=[int]$_.Number; name=[string]$_.FriendlyName; bus=[string]$_.BusType; size=[int64]$_.Size; boot=[bool]$_.IsBoot; system=[bool]$_.IsSystem; locked=[bool]$_.IsReadOnly; id=[string]$_.UniqueId; serial=[string]$_.SerialNumber; path=[string]$_.Path; letters=@($l[[int]$_.Number]) } })`

const START = "$ProgressPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8;"
export const shell = (script, wait = 60000) => new Promise((ok, no) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(START + script, 'utf16le').toString('base64')], { timeout: wait, windowsHide: true, maxBuffer: 1 << 24 }, (e, out, err) => e ? no(new Error(err || e.message)) : ok(out)))

// The reason a drive may not be used, or '' when it may. Drives that are not USB are not even shown.
export const why = (d) => d.boot || d.system || d.letters.includes('C') ? 'windows' : d.locked ? 'locked' : d.size < SMALL ? 'small' : d.size > BIG ? 'big' : ''
// Says which drive this is, so a stick that was swapped is not erased.
export const mark = (d) => createHash('sha256').update([d.n, d.name, d.size, d.id, d.serial, d.path].join('\n')).digest('hex').slice(0, 24)
// The same sum in PowerShell, for a drive in $d
export const MARK = `$m=[BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes((([string]$d.Number),$d.FriendlyName,([string]$d.Size),$d.UniqueId,$d.SerialNumber,$d.Path -join [char]10)))).Replace('-','').ToLower().Substring(0,24);`
export const choose = (all) => all.map((d) => ({ ...d, letters: d.letters.filter(Boolean) })).filter((d) => d.bus === 'USB' && d.size > 0).map((d) => ({ n: d.n, name: d.name.trim(), size: d.size, letters: d.letters, why: why(d), mark: mark(d) }))
export const drives = async () => JSON.parse((await shell(ASK)) || '[]')
export const sticks = async () => choose(await drives())
