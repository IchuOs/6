// Which addresses may load. Must agree with ../../contract/cases.json.
const WEB = { 'https:': '443', 'http:': '80', 'wss:': '443', 'ws:': '80' }

function parse(address) {
  try { return new URL(address) } catch { return null }
}

const hostOf = (url) => url.hostname.toLowerCase().replace(/\.$/, '')

/** This computer, the home network, and bare names such as "router". The URL parser has already turned odd spellings into plain ones. */
function isLocal(host) {
  if (host.startsWith('[')) return !/^\[[23]/.test(host) // only public IPv6 addresses start with 2 or 3
  if (!host.includes('.') || /\.(localhost|local|internal|lan|home|arpa)$/.test(host)) return true
  const ip = host.match(/^(\d+)\.(\d+)\.\d+\.\d+$/)
  if (!ip) return false
  const [a, b] = [+ip[1], +ip[2]]
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168)
}

// Video players that websites borrow. Their page cannot open unless it is on the list, so its parts are stopped too:
// then a site notices and uses its own player (Code.org does), instead of leaving an empty space.
const PLAYERS = ['youtube.com', 'youtube-nocookie.com']

const onList = (host, sites) => sites.some((s) => host === s || host.endsWith('.' + s))

/**
 * kind: 'page' (the whole view), 'frame' (a page inside a page) or 'part' (pictures, scripts, video, data).
 * test: names ending in .localhost count as ordinary websites.
 */
function mayLoad(kind, address, sites, test = false) {
  const url = parse(address)
  if (!url) return false
  if (kind !== 'page' && url.protocol === 'blob:') return kind === 'part' || mayLoad('frame', url.origin, sites, test)
  if (kind === 'part' && url.protocol === 'data:') return true
  if (kind === 'frame' && url.protocol === 'about:') return true
  const host = url.hostname && hostOf(url)
  if (!host || !(url.protocol in WEB)) return false
  if (test && host.endsWith('.localhost')) return kind === 'part' || onList(host, sites)
  if (isLocal(host)) return false
  if (kind === 'part') return !onList(host, PLAYERS) || onList(host, sites)
  return /^https?:$/.test(url.protocol) && (url.port === '' || url.port === WEB[url.protocol]) && onList(host, sites)
}

module.exports = { mayLoad, hostOf: (address) => { const u = parse(address); return u ? hostOf(u) : '' } }
