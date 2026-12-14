"""Takes apps and updates sent from the parent's computer over the home network.

Off until the parent switches it on in Parents, which shows a code. Whoever sends must know the code: every message is sealed
with it, and each seal works once. Apps go into the AppStore; a new IchuOs waits until the parent approves it on the laptop.
"""
import base64, binascii, hashlib, hmac, json, pathlib, re, secrets, shutil, threading, time, zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from claude_apps import Broken, read

PORT = 4790
MAX_SENT, MAX_OPEN = 60_000_000, 120_000_000
SAFE = re.compile(r"(?!\.)[A-Za-z0-9_.-]+(/(?!\.)[A-Za-z0-9_.-]+)*")


def new_code():
    """Twelve letters and numbers without look-alikes, in threes."""
    s = "".join(secrets.choice("ABCDEFGHJKMNPQRSTVWXYZ23456789") for _ in range(12))
    return "-".join(s[i:i + 3] for i in range(0, 12, 3))


def seal(code, ticket, path, body):
    return hmac.new(code.encode(), f"{ticket}\n{path}\n{hashlib.sha256(body).hexdigest()}".encode(), hashlib.sha256).hexdigest()


def unpack(body, folder):
    """Writes the files of one parcel into an empty folder. Raises Broken when the parcel is not right."""
    try:
        d = zlib.decompressobj(31)
        raw = d.decompress(body, MAX_OPEN)
        files = json.loads(raw)["files"]
        if d.unconsumed_tail or not isinstance(files, dict) or not 0 < len(files) < 2000:
            raise ValueError
        for name, data in files.items():
            if not SAFE.fullmatch(name):
                raise ValueError
            f = folder / name
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(base64.b64decode(data, validate=True))
    except (ValueError, KeyError, TypeError, zlib.error, binascii.Error, OSError):
        raise Broken("it did not arrive in one piece") from None


class Receiver:
    def __init__(self, apps, update, version, port=PORT, host="0.0.0.0"):
        self.apps, self.update, self.version, self.port, self.host = pathlib.Path(apps), pathlib.Path(update), version, port, host
        self.code, self.server, self.lock = "", None, threading.Lock()
        self.tickets, self.wrong, self.until = {}, 0, 0.0

    def start(self, code):
        self.code = code
        if self.server:
            return
        me = self

        class Handler(BaseHTTPRequestHandler):
            server_version, sys_version, timeout = "IchuOs", "", 60

            def log_message(self, *a):
                pass

            def reply(self, code, d):
                body = json.dumps(d).encode()
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                if self.path != "/hello":
                    return self.reply(404, {"error": "not found"})
                with me.lock:
                    now = time.monotonic()
                    me.tickets = {t: at for t, at in me.tickets.items() if now - at < 60}
                    if len(me.tickets) > 50:
                        return self.reply(429, {"error": "busy"})
                    ticket = secrets.token_hex(16)
                    me.tickets[ticket] = now
                self.reply(200, {"name": "IchuOs", "version": me.version, "ticket": ticket})

            def do_POST(self):
                n = int(self.headers.get("Content-Length") or 0) if (self.headers.get("Content-Length") or "").isdigit() else 0
                if not 0 < n <= MAX_SENT or time.monotonic() < me.until:
                    self.close_connection = True
                    return self.reply(413 if n > MAX_SENT else 429, {"error": "too big" if n > MAX_SENT else "Too many wrong codes. Wait a minute."})
                with me.lock:
                    if self.headers.get("X-Ticket") not in me.tickets:
                        self.close_connection = True
                        return self.reply(403, {"error": "That took too long. Try again."})
                    ticket = self.headers["X-Ticket"]
                    del me.tickets[ticket]
                body = self.rfile.read(n)
                if not hmac.compare_digest(seal(me.code, ticket, self.path, body), self.headers.get("X-Seal") or ""):
                    me.wrong += 1
                    if me.wrong % 5 == 0:
                        me.until = time.monotonic() + 60
                    return self.reply(403, {"error": "The code is not right."})
                me.wrong = 0
                try:
                    with me.lock:
                        what = me.take(self.path, body)
                    self.reply(200, {"ok": True, "got": what})
                except (Broken, OSError) as e:
                    self.reply(409, {"error": str(e) if isinstance(e, Broken) else "There is no room for it."})

        self.server = ThreadingHTTPServer((self.host, self.port), Handler)
        self.server.daemon_threads = True
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def stop(self):
        if self.server:
            self.server.shutdown()
            self.server.server_close()
            self.server = None
        self.code, self.tickets = "", {}

    def take(self, path, body):
        m = re.fullmatch(r"/app/([a-z][a-z0-9-]{1,29})", path)
        if m:
            box = self.apps / f".in-{m[1]}"
            shutil.rmtree(box, ignore_errors=True)
            try:
                new = box / m[1]
                new.mkdir(parents=True)
                unpack(body, new)
                card = read(new)
                shutil.rmtree(self.apps / m[1], ignore_errors=True)
                new.rename(self.apps / m[1])
            finally:
                shutil.rmtree(box, ignore_errors=True)
            return card["name"]
        if path == "/update":
            box = self.update / "in"
            shutil.rmtree(box, ignore_errors=True)
            try:
                box.mkdir(parents=True)
                unpack(body, box)
                for need in ("app/ichuos.py", "app/web/index.html", "window/main.js", "version"):
                    if not (box / need).is_file():
                        raise Broken("it is not a whole IchuOs update")
                v = (box / "version").read_text().strip()
                if not v.isdigit():
                    raise Broken("it has no version")
                shutil.rmtree(self.update / "next", ignore_errors=True)
                box.rename(self.update / "next")
            finally:
                shutil.rmtree(box, ignore_errors=True)
            return f"IchuOs version {v}"
        raise Broken("this laptop does not know what that is")

    def waiting(self):
        try:
            return int((self.update / "next" / "version").read_text())
        except (OSError, ValueError):
            return None

    def install(self):
        """Makes the update that waits the one that runs after a restart. The old one is kept until then."""
        now, old = self.update / "now", self.update / "old"
        shutil.rmtree(old, ignore_errors=True)
        if now.exists():
            now.rename(old)
        (self.update / "next").rename(now)
        (self.update / "tries").write_text("0")
        shutil.rmtree(old, ignore_errors=True)
