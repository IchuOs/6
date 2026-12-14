"""A small door on the home Wi-Fi for the parent's phone: see the time left, add minutes, pause, bedtime, send a message.

Closed until the parent opens it in Parents, which shows a picture to scan. The picture holds a secret that stays in the part of the
address a phone never sends. Every command is sealed with it, and each seal works once.
"""
import hashlib, hmac, json, pathlib, secrets, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 4791
PAGE = pathlib.Path(__file__).parent / "phone.html"
DO = {"look", "more", "less", "pause", "resume", "bed", "wake", "say"}


def seal(key, ticket, body):
    return hmac.new(key.encode(), f"{ticket}\n{body}".encode(), hashlib.sha256).hexdigest()


class Phone:
    def __init__(self, store, port=PORT, host="0.0.0.0"):
        self.store, self.port, self.host = store, port, host
        self.server, self.lock, self.tickets, self.wrong, self.until = None, threading.Lock(), {}, 0, 0.0
        self.seen = {"at": 0.0}  # what IchuOs last told about itself
        self.note = None  # the message on the child's screen

    @property
    def key(self):
        return self.store.data.get("phone", "")

    def open(self, fresh=False):
        if fresh or not self.key:
            self.store.data["phone"] = secrets.token_hex(16)
            self.store.save()
        if self.server:
            return
        me = self

        class Handler(BaseHTTPRequestHandler):
            server_version, sys_version, timeout = "IchuOs", "", 20

            def log_message(self, *a):
                pass

            def reply(self, code, body, kind="application/json"):
                body = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode()
                self.send_response(code)
                for k, v in {"Content-Type": kind + "; charset=utf-8", "Content-Length": str(len(body)), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
                             "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}.items():
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                if self.path == "/":
                    return self.reply(200, PAGE.read_bytes(), "text/html")
                if self.path != "/ticket":
                    return self.reply(404, {"error": "not found"})
                with me.lock:
                    now = time.monotonic()
                    me.tickets = {t: at for t, at in me.tickets.items() if now - at < 30}
                    if len(me.tickets) > 200:
                        return self.reply(429, {"error": "busy"})
                    t = secrets.token_hex(12)
                    me.tickets[t] = now
                self.reply(200, {"ticket": t})

            def do_POST(self):
                n = self.headers.get("Content-Length") or ""
                if self.path != "/do" or not n.isdigit() or not 0 < int(n) < 2000 or time.monotonic() < me.until:
                    self.close_connection = True
                    return self.reply(429 if time.monotonic() < me.until else 400, {"error": "Wait a minute and try again."})
                body = self.rfile.read(int(n)).decode("utf8", "replace")
                with me.lock:
                    ticket = self.headers.get("X-Ticket") or ""
                    known = me.tickets.pop(ticket, None) is not None
                    if not known or not me.key or not hmac.compare_digest(seal(me.key, ticket, body), self.headers.get("X-Seal") or ""):
                        if known:
                            me.wrong += 1
                            if me.wrong % 10 == 0:
                                me.until = time.monotonic() + 60
                        return self.reply(403, {"error": "This link is old. Scan the picture in Parents again."})
                    me.wrong = 0
                try:
                    d = json.loads(body)
                    self.reply(200, me.act(d if isinstance(d, dict) else {}))
                except ValueError:
                    self.reply(400, {"error": "That did not work."})

        self.server = ThreadingHTTPServer((self.host, self.port), Handler)
        self.server.daemon_threads = True
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        if self.server:
            self.server.shutdown()
            self.server.server_close()
            self.server = None
        self.store.data["phone"] = ""
        self.store.save()

    def act(self, d):
        do = d.get("do")
        if do not in DO:
            raise ValueError
        with self.store.lock:
            if do != "look" and self.seen.get("day"):
                parent = self.store.data["parent"]
                today = parent.get("today") or {}
                if today.get("day") != self.seen["day"]:
                    today = {"day": self.seen["day"]}
                if do in ("more", "less"):
                    today["extra"] = max(-240, min(240, today.get("extra", 0) + (10 if do == "more" else -10)))
                elif do in ("pause", "resume"):
                    today["paused"] = do == "pause"
                elif do in ("bed", "wake"):
                    today["bed"] = do == "bed"
                parent["today"] = today
                self.store.save()
            if do == "say":
                text = " ".join(str(d.get("text") or "").split())[:80]
                if not text:
                    raise ValueError
                self.note = {"id": secrets.token_hex(4), "text": text, "seen": False}
            today = self.store.data["parent"].get("today") or {}
            here = time.monotonic() - self.seen["at"] < 20 and self.seen["at"] > 0
            now = {"paused": bool(today.get("paused")), "bed": bool(today.get("bed"))} if today.get("day") == self.seen.get("day") else {"paused": False, "bed": False}
        return {"here": here, "left": self.seen.get("left"), "app": self.seen.get("app", "") if here else "", **now, "note": self.note}

    def beat(self, d):
        """IchuOs's own page says how things are, and hears what the phone asked for."""
        left, day = d.get("left"), d.get("day")
        self.seen = {"at": time.monotonic(), "left": left if isinstance(left, int) else 0, "day": day if isinstance(day, str) and len(day) == 10 else "", "app": str(d.get("app") or "")[:40]}
        if self.note and d.get("seen") == self.note["id"]:
            self.note["seen"] = True
        return {"today": self.store.data["parent"].get("today") or {}, "note": self.note if self.note and not self.note["seen"] else None}
