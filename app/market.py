"""The AppStore on the internet: a public list of apps, sealed by whoever makes them.

IchuOs trusts the seal and not the place the list came from. Every app is checked against the sealed list before it is used.
Nothing about the child or this computer is sent: these are plain downloads.
"""
import hashlib, http.client, json, pathlib, shutil, threading, time, urllib.request

from claude_apps import OS, Broken, parts, read
from receive import unpack

HOME = "https://raw.githubusercontent.com/IchuOs/AppStore/main/store/"
KEY = "5b61db4b588c5eeb226f95f4698455586d998c164247b831d5896e3cb801cba2"  # AppStore/tools/store.pub
MAX_LIST, MAX_APP, MAX_PICTURE, STALE = 8_000_000, 30_000_000, 600_000, 600
STARTERS = json.loads((pathlib.Path(__file__).parent / "starter" / "list.json").read_text())  # on every computer from the start
USES = ()  # what an app may ask for beyond its box

# ---- Is this seal made with that key? Ed25519 from RFC 8032, only the checking half. ----
P = 2**255 - 19
Q = 2**252 + 27742317777372353535851937790883648493
D = -121665 * pow(121666, P - 2, P) % P
ROOT = pow(2, (P - 1) // 4, P)


def _add(a, b):
    w, x, y, z = (a[1] - a[0]) * (b[1] - b[0]) % P, (a[1] + a[0]) * (b[1] + b[0]) % P, 2 * a[3] * b[3] * D % P, 2 * a[2] * b[2] % P
    e, f, g, h = x - w, z - y, z + y, x + w
    return e * f % P, g * h % P, f * g % P, e * h % P


def _times(n, a):
    out = (0, 1, 1, 0)
    while n:
        if n & 1:
            out = _add(out, a)
        a, n = _add(a, a), n >> 1
    return out


def _point(b):
    y, odd = int.from_bytes(b, "little") & (1 << 255) - 1, b[31] >> 7
    if y >= P:
        return None
    xx = (y * y - 1) * pow(D * y * y + 1, P - 2, P) % P
    x = pow(xx, (P + 3) // 8, P)
    if (x * x - xx) % P:
        x = x * ROOT % P
    if (x * x - xx) % P or (x == 0 and odd):
        return None
    x = P - x if x & 1 != odd else x
    return x, y, 1, x * y % P


BASE = _point((4 * pow(5, P - 2, P) % P).to_bytes(32, "little"))


def sealed(key, text, seal):
    if len(key) != 32 or len(seal) != 64:
        return False
    a, r, s = _point(key), _point(seal[:32]), int.from_bytes(seal[32:], "little")
    if a is None or r is None or s >= Q:
        return False
    h = int.from_bytes(hashlib.sha512(seal[:32] + key + text).digest(), "little") % Q
    x, y = _times(s, BASE), _add(r, _times(h, a))
    return not ((x[0] * y[2] - y[0] * x[2]) % P or (x[1] * y[2] - y[1] * x[2]) % P)


def fetch(address, most):
    try:
        with urllib.request.urlopen(urllib.request.Request(address, headers={"User-Agent": "IchuOs"}), timeout=20) as r:
            data = r.read(most + 1)
    except http.client.HTTPException as e:
        raise OSError("it stopped halfway") from e
    if len(data) > most:
        raise OSError("too big")
    return data


class Market:
    def __init__(self, store, shelf, home=HOME, key=KEY, get=fetch, system=OS, clock=time.time, box=None):
        self.store, self.shelf, self.home, self.key, self.get, self.system_now, self.clock = store, shelf, home, key, get, system, clock
        self.file, self.busy = store.path.parent / "market.json", threading.Lock()
        self.list, self.looked = {"serial": 0, "apps": []}, 0.0
        self.box = pathlib.Path(box or pathlib.Path(__file__).parent / "starter")  # a small part of the store that came with IchuOs
        for f in (self.box / "catalog.json", self.file):
            try:
                d = self.open(f.read_bytes())
                self.list = max(self.list, d, key=lambda x: x["serial"])
            except (OSError, Broken):
                continue

    def open(self, raw):
        try:
            box = json.loads(raw)
            data = box["data"]
            if not sealed(bytes.fromhex(self.key), data.encode(), bytes.fromhex(box["seal"])):
                raise Broken("the list of apps has the wrong seal")
            d = json.loads(data)
            if d["format"] != 1:
                raise Broken("the list of apps is for a newer IchuOs")
            return d
        except (ValueError, KeyError, TypeError, AttributeError):
            raise Broken("the list of apps cannot be read") from None

    def look(self, now=False):
        """Reads the list again when it is old. Returns why not, in plain words, or ''."""
        if not now and 0 <= self.clock() - self.looked < STALE:
            return ""
        try:
            raw = self.get(self.home + "catalog.json", MAX_LIST)
            d = self.open(raw)
        except OSError:
            return "" if self.list["apps"] and not now else "no internet"
        except Broken as e:
            return str(e)
        self.looked = self.clock()
        if d["serial"] < self.list["serial"]:
            return "an old list of apps came back"  # somebody may be trying to bring back an old version
        if d["serial"] > self.list["serial"]:
            part = self.file.with_suffix(".part")
            part.write_bytes(raw)
            part.replace(self.file)
            self.list = d
        return ""

    def best(self, app):
        """The newest version that runs on this IchuOs."""
        for v in app["versions"]:
            if parts(v["needs"]) <= parts(self.system_now) and all(u in USES for u in v["uses"]):
                return v
        return None

    def offers(self):
        """What the AppStore shows. The store's lock is held."""
        off = self.store.data.get("declined", {})
        return [{k: a[k] for k in ("id", "name", "about", "group", "skills", "colors", "new")} | {"version": v["version"], "size": v["size"]}
                | {"ages": a.get("ages"), "date": a.get("date"), "more": a.get("more", ""), "shots": len(a.get("shots", [])), "pic": "".join(s["sha256"][:4] for s in a.get("shots", []))}
                for a in self.list["apps"] if a["id"] not in off and (v := self.best(a))]

    def system(self, build):
        """A newer IchuOs in the sealed list, or None. build is the one that runs now, 0 when this is not a laptop."""
        s = self.list.get("ichuos")
        return {k: s[k] for k in ("version", "build", "size", "new")} if s and (s["build"] > build if build else parts(s["version"]) > parts(self.system_now)) else None

    def fetch_system(self, build):
        s = self.list.get("ichuos")
        if not s or s["build"] <= build:
            raise Broken("there is no newer IchuOs")
        raw = self.get(self.home + s["file"], MAX_APP)
        if len(raw) != s["size"] or hashlib.sha256(raw).hexdigest() != s["sha256"]:
            raise Broken("it did not arrive in one piece")
        return raw

    def icon(self, name):
        return next((a["icon"].encode() for a in self.list["apps"] if a["id"] == name), None)

    def picture(self, name, n):
        """Picture n of an app's page, counted from 1, or None. It is downloaded once and then kept here."""
        app = next((a for a in self.list["apps"] if a["id"] == name), None)
        shots = app.get("shots", []) if app else []
        if not 0 < n <= len(shots):
            return None
        s = shots[n - 1]
        good = lambda raw: len(raw) == s["size"] and hashlib.sha256(raw).hexdigest() == s["sha256"] and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
        kept = self.file.parent / "pictures" / f"{name}-{n}.webp"
        try:
            raw = kept.read_bytes()
            if good(raw):
                return raw
        except OSError:
            pass
        try:
            raw = self.get(self.home + s["file"], MAX_PICTURE)
        except OSError:
            return None  # no internet: the page shows the app's drawing
        if not good(raw):
            return None
        try:
            kept.parent.mkdir(exist_ok=True)
            part = kept.with_suffix(f".{threading.get_ident()}")
            part.write_bytes(raw)
            part.replace(kept)
        except OSError:
            pass  # two windows asked at once, or the disk is full: it can still be shown
        return raw

    def install(self, name):
        """Downloads one app and checks it. The version that is there stays until the new one is complete. Returns its card."""
        app = next((a for a in self.list["apps"] if a["id"] == name), None)
        v = self.best(app) if app else None
        if not v:
            raise Broken("it is not in the AppStore")
        near = self.box / v["file"]
        raw = near.read_bytes() if near.is_file() else self.get(self.home + v["file"], MAX_APP)
        if len(raw) != v["size"] or hashlib.sha256(raw).hexdigest() != v["sha256"]:
            raise Broken("it did not arrive in one piece")
        with self.busy:
            box = self.shelf.mine / f".get-{name}"
            shutil.rmtree(box, ignore_errors=True)
            try:
                new = box / name
                new.mkdir(parents=True)
                unpack(raw, new)
                card = read(new)
                if card["version"] != v["version"]:
                    raise Broken("it is another version than the list says")
                with self.store.lock:
                    self.shelf.place(new, card)
                return card
            finally:
                shutil.rmtree(box, ignore_errors=True)

    def starters(self):
        """Math, Clock and a few more are there from the first start, also without the internet."""
        for name in STARTERS:
            if name not in self.store.data.get("apps", {}) and name not in self.store.data.get("declined", {}):
                try:
                    self.install(name)
                except (Broken, OSError):
                    continue  # it comes with the next look at the store

    def behind(self):
        """Apps the child has that are missing here or have a newer version. The store's lock is held."""
        have, got = {a["id"]: a["version"] for a in self.shelf.ready()}, self.store.data["kid"].get("got", [])
        out = []
        for a in self.list["apps"]:
            v = self.best(a)
            if v and a["id"] not in self.store.data.get("declined", {}) and (parts(v["version"]) > parts(have[a["id"]]) if a["id"] in have else f"c-{a['id']}" in got):
                out.append(a["id"])
        return out

    def catch_up(self):
        """Brings everything up to date. Called only while no app is open."""
        with self.store.lock:
            todo = self.behind()
        done = []
        for name in todo:
            try:
                done.append(self.install(name)["name"])
            except (Broken, OSError):
                continue  # tried again next time
        return done
