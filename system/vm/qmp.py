"""Presses keys, taps and takes pictures of the pretend laptop: qmp.py key ctrl-alt-f2 | type hello | tap 400 300 | shot /x.png | cmd system_powerdown"""
import json, socket, sys, time

s = socket.socket(socket.AF_UNIX); s.connect("/tmp/qmp"); f = s.makefile("rw")


def do(name, **a):
    f.write(json.dumps({"execute": name, "arguments": a}) + "\n"); f.flush()
    while True:
        r = json.loads(f.readline())
        if "return" in r or "error" in r:
            return r


f.readline(); do("qmp_capabilities")
W, H = 1366, 768
NAMES = {" ": "spc", ".": "dot", "-": "minus", "/": "slash", "\n": "ret"}
key = lambda k: do("send-key", keys=[{"type": "qcode", "data": x} for x in k.split("-")])
a = sys.argv[1:]
while a:
    c = a.pop(0)
    if c == "key": print(key(a.pop(0)))
    elif c == "type":
        for ch in a.pop(0):
            key(NAMES.get(ch, ch) if not ch.isupper() else "shift-" + ch.lower()); time.sleep(.04)
    elif c == "tap":
        x, y = int(a.pop(0)), int(a.pop(0)); ev = lambda *e: do("input-send-event", events=list(e))
        ev({"type": "abs", "data": {"axis": "x", "value": x * 32767 // W}}, {"type": "abs", "data": {"axis": "y", "value": y * 32767 // H}}); time.sleep(.08)
        for down in (True, False): ev({"type": "btn", "data": {"down": down, "button": "left"}}); time.sleep(.06)
    elif c == "wait": time.sleep(float(a.pop(0)))
    elif c == "shot": print(do("screendump", filename=a.pop(0), format="png"))
    elif c == "cmd": print(do(a.pop(0)))
