"""IchuOs: shows the screens, saves everything, and guards the parent PIN. Needs only Python 3.11+.

Run:        python ichuos.py
Check apps: python ichuos.py --check-apps
Forgot PIN: python ichuos.py --reset-pin
"""
import argparse, hashlib, hmac, json, mimetypes, os, pathlib, secrets, shutil, sys, threading, time
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from claude_apps import OS, Broken, Shelf, rules
from hear import Ear
from helper import Helper, Trouble
from market import STARTERS, Market
from moved import move_progress
from phone import Phone
from receive import Receiver, new_code

WEB = pathlib.Path(__file__).parent / "web"
MAX_BODY = 4_000_000
SESSION = 15 * 60  # a parent who walks away is locked out after this many seconds
TYPES = {".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp"}
HEADERS = {
    "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), display-capture=()",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-cache",
}


# The websites a new IchuOs starts with. After that the parent's own list is used.
FIRST_SITES = [{"u": "pbskids.org", "n": "PBS KIDS"}, {"u": "kids.nationalgeographic.com", "n": "Nat Geo Kids"},
               {"u": "spaceplace.nasa.gov", "n": "NASA Space Place"}, {"u": "starfall.com", "n": "Starfall"}]


class Store:
    """One JSON file: the PIN (scrambled), what the parent set, and what the child did."""

    def __init__(self, folder):
        self.path = pathlib.Path(folder) / "ichuos.json"
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.lock = threading.RLock()
        self.data = self._read()

    def _read(self):
        empty = {"v": 1, "pin": None, "parent": {}, "kid": {}}
        found = False
        for p in (self.path, self.path.with_suffix(".bak")):
            try:
                d = json.loads(p.read_text(encoding="utf8"))
                if isinstance(d, dict):
                    return empty | d
            except FileNotFoundError:
                continue
            except ValueError:
                pass
            found = True
        if found:
            # Starting empty here would let anyone choose a new PIN, so stop instead.
            raise SystemExit(f"{self.path} is damaged and so is its backup. Nothing was changed.")
        return empty

    def save(self):
        with self.lock:
            tmp = self.path.with_suffix(".tmp")
            with open(tmp, "w", encoding="utf8") as f:
                json.dump(self.data, f, ensure_ascii=False, separators=(",", ":"))
                f.flush()
                os.fsync(f.fileno())
            if self.path.exists():
                os.replace(self.path, self.path.with_suffix(".bak"))
            os.replace(tmp, self.path)

    @staticmethod
    def _scramble(pin, salt):
        return hashlib.pbkdf2_hmac("sha256", pin.encode(), bytes.fromhex(salt), 200_000).hex()

    def set_pin(self, pin):
        salt = secrets.token_hex(16)
        self.data["pin"] = {"salt": salt, "hash": self._scramble(pin, salt)}

    def pin_ok(self, pin):
        p = self.data["pin"]
        return bool(p) and hmac.compare_digest(p["hash"], self._scramble(pin, p["salt"]))


def good_pin(v):
    return isinstance(v, str) and len(v) == 4 and v.isascii() and v.isdigit()


class Guard:
    """Parent sessions, and a wait after wrong PINs: 30 seconds after five, then longer each time."""

    def __init__(self, clock=time.monotonic):
        self.clock, self.tokens, self.wrong, self.until = clock, {}, 0, 0.0

    def wait(self):
        return max(0, int(self.until - self.clock() + 0.999))

    def miss(self):
        self.wrong += 1
        if self.wrong >= 5:
            self.until = self.clock() + min(900, 30 * 2 ** (self.wrong - 5))

    def open(self):
        self.wrong, self.until = 0, 0.0
        token = secrets.token_urlsafe(32)
        self.tokens = {token: self.clock()}
        return token

    def ok(self, token):
        at = self.tokens.get(token)
        if at is None or self.clock() - at > SESSION:
            self.tokens.pop(token, None)
            return False
        self.tokens[token] = self.clock()
        return True


def make_server(folder, host="127.0.0.1", port=4780, guard=None, apps=None, laptop=None, receiver=None, phone=None, client=None, market=None):
    store, guard = Store(folder), guard or Guard()
    grown = {}  # the sum that stands in for a PIN while a new stick has none
    helper, ear, phone = Helper(store, client), Ear(), phone or Phone(store)
    if phone.store is None:
        phone.store = store
    for d in store.data.get("drafts", []):
        if d["state"] == "writing":  # it was switched off in the middle
            d["state"] = "new"
    if phone.key:
        phone.open()
    shelf = Shelf(store, apps or pathlib.Path(folder) / "no-apps", drafts=os.environ.get("ICHUOS_DRAFTS") == "1")
    move_progress(store)
    for a in shelf.ready():  # copies from before the AppStore had versions, which the child never took
        if a["version"] == "0.0.0" and "c-" + a["id"] not in store.data["kid"].get("got", []) and not shelf.source.is_dir():
            shelf.drop(a["id"])
    market = market(store, shelf) if market else Market(store, shelf, **({"home": os.environ["ICHUOS_STORE"], "key": os.environ["ICHUOS_STORE_PUB"]} if os.environ.get("ICHUOS_STORE") else {}))
    market.starters()
    if receiver and store.data.get("receive"):
        receiver.start(store.data["receive"])

    class Handler(BaseHTTPRequestHandler):
        server_version, sys_version = "IchuOs", ""
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):
            pass

        def reply(self, code, body, kind="application/json", cookie=None, extra=None):
            if not isinstance(body, bytes):
                body = json.dumps(body, ensure_ascii=False).encode()
            self.send_response(code)
            self.send_header("Content-Type", kind + ("; charset=utf-8" if not kind.startswith("font") else ""))
            self.send_header("Content-Length", str(len(body)))
            for k, v in (HEADERS | (extra or {})).items():
                self.send_header(k, v)
            if cookie is not None:
                self.send_header("Set-Cookie", f"parent={cookie}; HttpOnly; SameSite=Strict; Path=/" + ("" if cookie else "; Max-Age=0"))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def local(self):
            """Only pages that IchuOs itself served may talk to it. A website in the Browser may not."""
            name = (self.headers.get("Host") or "").rsplit(":", 1)[0]
            origin = self.headers.get("Origin")
            # An app in its box has no address of its own, so the browser calls it "null". It may read apps and the kit only.
            boxed = origin == "null" and self.command in ("GET", "HEAD") and self.path.startswith(("/apps/", "/kit/"))
            return name in ("localhost", "127.0.0.1") and (boxed or origin in (None, "http://" + (self.headers.get("Host") or "")))

        def parent(self):
            c = SimpleCookie(self.headers.get("Cookie", "")).get("parent")
            return bool(c) and guard.ok(c.value)

        def state(self):
            d = store.data
            return {"ready": bool(d["pin"]), "parent": {"sites": FIRST_SITES} | d["parent"], "kid": d["kid"], "apps": shelf.ready(), "store": market.offers(), "starters": STARTERS, "os": OS, "rev": d.get("rev", 0), "laptop": bool(laptop), "live": bool(laptop and laptop.live()),
                    "library": d.get("library", []), "drafts": len(d.get("drafts", [])), "ear": ear.ready(), "ai": bool(d.get("ai", {}).get("key"))}

        def sites(self):
            """The list the window follows. Empty until a PIN is set, and while the Browser is hidden."""
            p = {"sites": FIRST_SITES} | store.data["parent"]
            hide = p.get("hide")
            if not store.data["pin"] or (isinstance(hide, list) and "browser" in hide) or not isinstance(p["sites"], list):
                return []
            return [s["u"] for s in p["sites"] if isinstance(s, dict) and isinstance(s.get("u"), str) and s["u"]]

        def do_GET(self):
            if not self.local():
                return self.reply(403, {"error": "local only"})
            path = self.path.split("?")[0]
            if path == "/api/health":
                return self.reply(200, {"ok": True})
            if path == "/api/sites":
                with store.lock:
                    return self.reply(200, {"sites": self.sites()})
            if path == "/api/apps":
                with store.lock:
                    return self.reply(200, self.shop())
            if path == "/api/media":
                p = store.data["parent"]  # the window asks before it lets IchuOs use the camera or the microphone
                return self.reply(200, {"camera": p.get("cam") == 1, "microphone": p.get("mic") == 1})
            if path == "/api/turn":
                return self.reply(200, {"on": store.data["parent"].get("rot", 1) != 0 and store.data["kid"].get("turn", 1) != 0})
            if path == "/api/about":
                mine = [f for f in pathlib.Path(folder).rglob("*") if f.is_file()]
                new = market.system(receiver.version if receiver else 0)
                return self.reply(200, (laptop.about() if laptop else {}) | {"os": OS, "system": receiver.version if receiver else None, "new": new, "own": sum(f.stat().st_size for f in mine), "apps": len(store.data.get("apps", {}))})
            if path == "/api/device":
                return self.reply(200, laptop.status()) if laptop else self.reply(404, {"error": "not a laptop"})
            if path in ("/", "/index.html"):
                with store.lock:
                    shelf.stock()
                    state = json.dumps(self.state(), ensure_ascii=False).replace("<", "\\u003c")
                page = (WEB / "index.html").read_text(encoding="utf8").replace("@@STATE@@", state)
                p = store.data["parent"]  # shut until the parent switches them on
                media = f"camera=({'self' if p.get('cam') == 1 else ''}), microphone=({'self' if p.get('mic') == 1 else ''}), geolocation=(), display-capture=()"
                return self.reply(200, page.encode(), "text/html", extra={"Permissions-Policy": media})
            if path.startswith("/store/") and path.endswith(".webp"):
                name, _, n = path[7:-5].partition("/")
                pic = market.picture(name, int(n)) if n.isdecimal() and len(n) < 3 else None
                return self.reply(200, pic, "image/webp", extra={"Cache-Control": "max-age=86400"}) if pic else self.reply(404, {"error": "not found"})
            if path.startswith("/store/"):
                icon = market.icon(path[7:].removesuffix(".svg"))
                return self.reply(200, icon, "image/svg+xml", extra={"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox"}) if icon else self.reply(404, {"error": "not found"})
            if path.startswith("/kit/") and not path[5:6].isdigit():
                path = "/kit/6/" + path[5:]  # apps from before the kit had a number
            if path.startswith("/apps/"):
                return self.app_file(path)
            f = (WEB / path.lstrip("/")).resolve()
            if not f.is_relative_to(WEB.resolve()) or not f.is_file():
                return self.reply(404, {"error": "not found"})
            self.reply(200, f.read_bytes(), TYPES.get(f.suffix) or mimetypes.guess_type(f.name)[0] or "application/octet-stream",
                       extra={"Access-Control-Allow-Origin": "*"} if path.startswith("/kit/") else None)

        def app_file(self, path):
            """A file of an app in the AppStore."""
            name, rest = (path.split("/", 3)[2:] + ["", ""])[:2]
            with store.lock:
                got = shelf.file(name, rest)
            if not got:
                return self.reply(404, {"error": "not found"})
            csp = rules("http://" + self.headers["Host"], f"/apps/{name}/")
            self.reply(200, *got, extra={"Content-Security-Policy": csp, "Access-Control-Allow-Origin": "*"})

        do_HEAD = do_GET

        def body(self):
            try:
                n = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                n = -1
            if not 0 <= n <= MAX_BODY:
                self.close_connection = True
                return None
            raw = self.rfile.read(n)
            if self.headers.get_content_type() != "application/json":
                return None
            try:
                d = json.loads(raw)
            except ValueError:
                return None
            return d if isinstance(d, dict) else None

        def do_POST(self):
            d = self.body()
            if not self.local():
                return self.reply(403, {"error": "local only"})
            if d is None:
                return self.reply(400, {"error": "bad request"})
            with store.lock:
                name = self.path.split("?")[0].removeprefix("/api/") if self.path.startswith("/api/") else ""
                act = getattr(self, "post_" + name, None)
                if act:
                    return act(d)
            # These can take a while, so they do not hold up saving.
            act = (getattr(self, "slow_" + name, None) or (getattr(self, "laptop_" + name, None) if laptop else None)) if name else None
            return act(d) if act else self.reply(404, {"error": "not found"})

        def post_ask(self, d):
            """The child asks a question or orders a story. A grown-up sees it before anything comes back."""
            why = helper.request(d)
            self.reply(409 if why else 200, {"error": why} if why else {"ok": True, "drafts": len(store.data["drafts"])})

        def post_beat(self, d):
            """IchuOs tells how things are and hears what the parent's phone asked for."""
            self.reply(200, phone.beat(d) | {"phone": bool(phone.key), "library": store.data.get("library", []), "drafts": len(store.data.get("drafts", []))})

        def slow_hear(self, d):
            """Follows a child who reads aloud. The sound stays in memory here and is gone after it was heard."""
            if store.data["parent"].get("mic") != 1 or not ear.ready():
                return self.reply(403, {"error": "off"})
            try:
                if "start" in d:
                    return self.reply(200, ear.start(d["start"]))
                if d.get("stop"):
                    ear.stop()
                    return self.reply(200, {"ok": True})
                self.reply(200, ear.hear(d["sound"]))
            except (KeyError, TypeError, ValueError, RuntimeError):
                self.reply(400, {"error": "bad request"})

        def slow_helper(self, d):
            """The parent's side of questions, stories and the AI key."""
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            do, ident, letter = d.get("do"), d.get("id"), None
            try:
                if do == "key":
                    helper.set_key(d.get("key"))
                elif do == "letter":
                    letter = helper.letter(d.get("facts"))
                with store.lock:
                    if do == "forget":
                        helper.forget_key()
                    elif do == "limit" and d.get("limit") in (2, 5, 10, 20):
                        helper.data["limit"] = d["limit"]
                        store.save()
                    elif do == "approve":
                        helper.approve(ident, d.get("out"))
                    elif do == "drop":
                        helper.drop(ident)
                    elif do == "write" and helper.find(ident):
                        helper.start(ident)
            except Trouble as e:
                return self.reply(409, {"error": str(e)} | helper.status())
            self.reply(200, helper.status() | {"library": store.data.get("library", [])} | ({"letter": letter} if letter else {}))

        def post_phone(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            if d.get("do") in ("open", "new"):
                try:
                    phone.open(fresh=d["do"] == "new")
                except OSError:
                    return self.reply(409, {"error": "Another program is using that door."})
            elif d.get("do") == "close":
                phone.close()
            at = laptop.addresses() if laptop else [a for a in os.environ.get("ICHUOS_ADDRESS", "").split(",") if a]
            self.reply(200, {"on": bool(phone.key), "links": [f"http://{a}:{phone.port}/#{phone.key}" for a in at] if phone.key else []})

        def laptop_sound(self, d):
            """The child may change it, up to the loudest the parent allows."""
            most = store.data["parent"].get("vol", 60)
            pct = d.get("pct")
            if not isinstance(pct, int):
                return self.reply(400, {"error": "bad request"})
            laptop.sound(min(pct, most if isinstance(most, int) else 60))
            self.reply(200, {"ok": True})

        def laptop_light(self, d):
            if not isinstance(d.get("pct"), int):
                return self.reply(400, {"error": "bad request"})
            laptop.light(d["pct"])
            self.reply(200, {"ok": True})

        def laptop_power(self, d):
            ok = laptop.power(d.get("do"))
            self.reply(200 if ok else 400, {"ok": ok})

        def laptop_wifi(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            name, password = d.get("name"), d.get("password") or ""
            if d.get("do") == "list":
                return self.reply(200, {"list": laptop.networks()})
            if not isinstance(name, str) or not 0 < len(name.encode()) <= 32 or name.startswith("-") or not isinstance(password, str) or len(password) > 63 or password.startswith("-"):
                return self.reply(400, {"error": "That name or password cannot be used."})
            if d.get("do") == "forget":
                laptop.forget(name)
                return self.reply(200, {"ok": True})
            no = laptop.join(name, password)
            self.reply(409 if no else 200, {"error": no} if no else {"ok": True})

        def laptop_zone(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            if "zone" not in d:
                return self.reply(200, {"zones": laptop.zones()})
            ok = laptop.set_zone(d["zone"])
            self.reply(200 if ok else 400, {"ok": ok})

        def laptop_receive(self, d):
            """Taking apps and updates from the parent's computer: on, off, and what has arrived."""
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            with store.lock:
                if d.get("on") is True:
                    store.data["receive"] = store.data.get("receive") or new_code()
                    receiver.start(store.data["receive"])
                    store.save()
                elif d.get("on") is False:
                    receiver.stop()
                    store.data["receive"] = ""
                    store.save()
                code = store.data.get("receive", "")
            self.reply(200, {"code": code, "addresses": laptop.addresses() if code else [], "version": receiver.version, "update": receiver.waiting(), "new": market.system(receiver.version)})

        def laptop_check(self, d):
            """Tests the drive or the internet, for About this computer."""
            r = laptop.check(d.get("what"))
            self.reply(200, r) if r else self.reply(400, {"error": "bad request"})

        def laptop_install(self, d):
            """The installer. It exists only when the laptop runs from a USB stick. Once there is a PIN, only the parent can start it."""
            do = d.get("do")
            if not laptop.live():
                return self.reply(404, {"error": "not from a stick"})
            if do == "look" or do == "state":
                return self.reply(200, laptop.installer(do=do))
            if not store.data["pin"]:  # a new stick: no PIN yet, so a sum keeps a young child from erasing the laptop
                if do == "ask":
                    grown.update(a=secrets.randbelow(7) + 13, b=secrets.randbelow(6) + 4, ok=False)
                    return self.reply(200, {"a": grown["a"], "b": grown["b"]})
                if do == "sum":
                    grown["ok"] = d.get("is") == grown.get("a", 0) * grown.get("b", 0) > 0
                    return self.reply(200 if grown["ok"] else 403, {"ok": grown["ok"]})
            if not (self.parent() if store.data["pin"] else grown.get("ok")):
                return self.reply(401, {"error": "locked"})
            if do == "go" and isinstance(d.get("drive"), str) and isinstance(d.get("mark"), str):
                r = laptop.installer(do="go", drive=d["drive"], mark=d["mark"])
                grown.clear()
                return self.reply(409 if "error" in r else 200, r)
            self.reply(400, {"error": "bad request"})

        def laptop_update(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            if d.get("do") == "fetch":
                try:
                    receiver.take("/update", market.fetch_system(receiver.version))
                    return self.reply(200, {"update": receiver.waiting()})
                except (Broken, OSError) as e:
                    return self.reply(409, {"error": str(e) if isinstance(e, Broken) else "no internet"})
            if d.get("do") == "no":
                shutil.rmtree(receiver.update / "next", ignore_errors=True)
                return self.reply(200, {"ok": True})
            if receiver.waiting() is None:
                return self.reply(409, {"error": "there is no update"})
            receiver.install()
            self.reply(200, {"ok": True})
            laptop.refresh()
            threading.Timer(1, os._exit, (0,)).start()

        def post_setup(self, d):
            name = d.get("name")
            if store.data["pin"]:
                return self.reply(409, {"error": "already set up"})
            if not good_pin(d.get("pin")) or not isinstance(name, str) or not name.strip():
                return self.reply(400, {"error": "name and 4-number PIN needed"})
            store.set_pin(d["pin"])
            store.data["parent"]["name"] = name.strip()[:14]
            store.save()
            self.reply(200, {"ok": True})

        def post_unlock(self, d):
            if guard.wait():
                return self.reply(429, {"wait": guard.wait()})
            if not good_pin(d.get("pin")) or not store.pin_ok(d["pin"]):
                guard.miss()
                return self.reply(403, {"wait": guard.wait()})
            self.reply(200, {"ok": True}, cookie=guard.open())

        def post_lock(self, d):
            guard.tokens.clear()
            self.reply(200, {"ok": True}, cookie="")

        def post_pin(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            if not good_pin(d.get("pin")):
                return self.reply(400, {"error": "4 numbers needed"})
            store.set_pin(d["pin"])
            store.save()
            self.reply(200, {"ok": True})

        def stale(self):
            """True when another window has saved since this one loaded. Saving then would undo what the other did."""
            rev = self.path.partition("?rev=")[2]
            return bool(rev) and rev != str(store.data.get("rev", 0))

        def keep(self, part, d):
            store.data[part] = d
            store.data["rev"] = store.data.get("rev", 0) + 1
            store.save()
            return {"ok": True, "rev": store.data["rev"]}

        def post_parent(self, d):
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            if self.stale():
                return self.reply(409, {"error": "another window saved"})
            self.reply(200, self.keep("parent", d))

        def post_kid(self, d):
            """The child's page may save play and answers, but cannot add an app that needs a grown-up's yes."""
            if self.stale():
                return self.reply(409, {"error": "another window saved"})
            old = store.data["kid"].get("got", [])
            if store.data["parent"].get("ask") and not self.parent():
                d["got"] = [a for a in (d.get("got") if isinstance(d.get("got"), list) else []) if a in old]
            self.reply(200, self.keep("kid", d) | {"got": d.get("got", [])})

        def post_newapps(self, d):
            """For the parent: what is in the AppStore, what was removed, and what cannot be used."""
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            self.reply(200, self.shop())

        def shop(self):
            """The apps on this computer and in the AppStore. For the parent also what was removed, and what is broken."""
            found, off = shelf.stock(), store.data.get("declined", {})
            mine = {a["id"]: {"id": a["id"], "name": a["name"], "about": a["about"]} for a in [*market.list["apps"], *found["off"]] if a["id"] in off}
            return {"apps": shelf.ready(), "store": market.offers()} | ({"off": list(mine.values()), "broken": found["broken"]} if self.parent() else {})

        def slow_market(self, d):
            """Looks on the internet for new apps, and brings the child's apps up to date. The page asks while no app is open."""
            why = market.look(now=d.get("now") is True and self.parent())
            done = market.catch_up() if d.get("update") is True else []
            with store.lock:
                self.reply(200, self.shop() | {"why": why, "done": done})

        def slow_get(self, d):
            """The child taps Get. When the parent wants to be asked, only the parent can."""
            name = d.get("id")
            if store.data["parent"].get("ask") and not self.parent():
                return self.reply(401, {"error": "ask"})
            try:
                if not isinstance(name, str) or name in store.data.get("declined", {}):
                    raise Broken("it is not in the AppStore")
                if name not in store.data.get("apps", {}):
                    market.install(name)
            except Broken as e:
                return self.reply(409, {"error": str(e)})
            except OSError:
                return self.reply(503, {"error": "no internet"})
            with store.lock:
                self.reply(200, self.shop())

        def post_app(self, d):
            """The parent removes an app, or puts one back."""
            if not self.parent():
                return self.reply(401, {"error": "locked"})
            name, do = d.get("id"), d.get("do")
            try:
                if do == "remove" and (name in store.data.get("apps", {}) or any(a["id"] == name for a in market.list["apps"])):
                    shelf.remove(name)
                elif do == "back" and name in store.data.get("declined", {}):
                    del store.data["declined"][name]
                    store.save()
                else:
                    raise Broken("it is not here any more")
            except (Broken, OSError) as e:
                return self.reply(409, {"error": str(e) if isinstance(e, Broken) else "its files could not be copied"})
            self.reply(200, self.shop())

    class Server(ThreadingHTTPServer):
        request_queue_size = 64  # the page asks for many files at once
        daemon_threads = True

    server = Server((host, port), Handler)
    server.store, server.helper, server.phone, server.ear, server.market = store, helper, phone, ear, market
    return server


def main():
    p = argparse.ArgumentParser(prog="ichuos")
    p.add_argument("--data", default=os.environ.get("ICHUOS_DATA", pathlib.Path(__file__).parent / "data"))
    p.add_argument("--apps", default=os.environ.get("ICHUOS_APPS", pathlib.Path(__file__).parent.parent / "AppStore" / "apps"), help="folder with apps that are being tested")
    p.add_argument("--check-apps", action="store_true", help="say whether each app in that folder can be added, and stop")
    p.add_argument("--host", default=os.environ.get("ICHUOS_HOST", "127.0.0.1"))
    p.add_argument("--port", type=int, default=4780)
    p.add_argument("--laptop", action="store_true", help="this is the IchuOs laptop: also look after Wi-Fi, sound, power and updates")
    p.add_argument("--reset-pin", action="store_true", help="forget the PIN; IchuOs asks for a new one and keeps everything else")
    a = p.parse_args()
    if a.reset_pin:
        s = Store(a.data)
        s.data["pin"] = None
        s.save()
        print("PIN removed. Restart IchuOs and choose a new one.")
        return
    if a.check_apps:
        from claude_apps import read
        bad = 0
        for f in sorted(f for f in pathlib.Path(a.apps).iterdir() if f.is_dir() and not f.name.startswith(("_", "."))):
            try:
                c = read(f)
                print(f"ok      {f.name}: {c['name']} ({c['group']})")
            except (Broken, OSError, UnicodeDecodeError) as e:
                bad += 1
                print(f"PROBLEM {f.name}: {e}")
        sys.exit(1 if bad else 0)
    laptop = receiver = None
    if a.laptop:
        from device import Laptop
        here = pathlib.Path(__file__).parent.parent
        laptop = Laptop(a.data)
        receiver = Receiver(a.apps, pathlib.Path(a.data).parent / "update", int((here / "version").read_text()))
    server = make_server(a.data, a.host, a.port, apps=a.apps, laptop=laptop, receiver=receiver)
    print(f"IchuOs is running at http://localhost:{a.port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)


if __name__ == "__main__":
    main()
