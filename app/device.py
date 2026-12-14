"""The laptop under IchuOs: battery, Wi-Fi, sound, brightness, time zone and power. Only used on the laptop (--laptop)."""
import json, os, pathlib, re, socket, subprocess, time
from concurrent.futures import ThreadPoolExecutor

POWER = pathlib.Path("/sys/class/power_supply")
ZONES = pathlib.Path("/usr/share/zoneinfo")
LIGHTS = pathlib.Path("/sys/class/backlight")
LIVE = pathlib.Path("/run/ichuos/live")  # there only when the laptop was started from a USB stick
DOOR = "/run/ichuos/install.sock"  # the installer, which is there only then too


def run(*cmd, wait=15):
    """The command's output, or None when it failed."""
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=wait, stdin=subprocess.DEVNULL)
        return r.stdout if r.returncode == 0 else None
    except (OSError, subprocess.TimeoutExpired):
        return None


def fields(line):
    """Splits one line of nmcli -t, where a colon inside a name is written as \\:"""
    return [p.replace("\\:", ":").replace("\\\\", "\\") for p in re.split(r"(?<!\\):", line)]


def word(path, other=""):
    try:
        return pathlib.Path(path).read_text().strip()
    except (OSError, ValueError):
        return other


def number(path):
    w = word(path)
    return int(w) if re.fullmatch(r"-?\d+", w) else None


class Laptop:
    def __init__(self, data):
        self.data, self.zone_file, self.ticks = pathlib.Path(data), pathlib.Path(data) / "zone", None
        self.dark = 0  # how often in a row the brightness did not want to change

    def battery(self):
        for b in sorted(POWER.glob("BAT*")) if POWER.is_dir() else []:
            try:
                out = {"pct": min(100, int((b / "capacity").read_text())), "charging": (b / "status").read_text().strip() in ("Charging", "Full", "Not charging")}
            except (OSError, ValueError):
                continue
            kind = "energy" if (b / "energy_now").exists() else "charge"  # some batteries count in watts, others in amperes
            now, full, new, use = number(b / f"{kind}_now"), number(b / f"{kind}_full"), number(b / f"{kind}_full_design"), number(b / ("power_now" if kind == "energy" else "current_now"))
            if not out["charging"] and now and use and use > 0:
                out["minutes"] = min(1800, round(now / use * 60))
            if full and new:
                out["health"] = min(100, round(full / new * 100))
            return out | {"cycles": number(b / "cycle_count") or None}
        return None

    def busy(self):
        """How much of the processor was used since the last look, in percent."""
        t = [int(x) for x in (word("/proc/stat").splitlines() or [""])[0].split()[1:]]
        was, self.ticks = self.ticks, t
        if not t or not was or sum(t) <= sum(was):
            return None
        return round(100 * (1 - (t[3] + t[4] - was[3] - was[4]) / (sum(t) - sum(was))))

    def warmth(self):
        for z in sorted(pathlib.Path("/sys/class/thermal").glob("thermal_zone*")):
            if word(z / "type") in ("x86_pkg_temp", "TCPU", "acpitz") and (c := number(z / "temp")) and 5000 < c < 120000:
                return round(c / 1000)
        return None

    def disk(self):
        """The drive IchuOs runs from."""
        try:
            part = pathlib.Path("/sys/dev/block") / "{}:{}".format(os.major(dev := os.stat(self.data).st_dev), os.minor(dev))
            d = part.resolve().parent
            return {"size": (number(d / "size") or 0) * 512, "name": word(d / "device/model")}
        except OSError:
            return {"size": 0, "name": ""}

    def about(self):
        """What this laptop is made of, and how it is doing now."""
        cpu = re.search(r"model name\s*:\s*(.+)", word("/proc/cpuinfo"))
        mem = {k: int(v) * 1024 for k, v in re.findall(r"^(\w+):\s+(\d+) kB", word("/proc/meminfo"), re.M)}
        room, dmi = os.statvfs(self.data), "/sys/class/dmi/id/"
        maker, model = word(dmi + "sys_vendor"), word(dmi + "product_name")
        if maker.lower() == "lenovo":
            model = word(dmi + "product_version", model)  # Lenovo writes the name people know here
        wave = next((f[1] for f in (fields(x) for x in (run("nmcli", "-t", "-f", "IN-USE,FREQ", "dev", "wifi", "list", "--rescan", "no") or "").splitlines()) if f[0] == "*"), "")
        band = int(re.sub(r"\D", "", wave) or 0)
        return self.status() | {
            "model": f"{maker.title() if maker.isupper() else maker} {model}".strip(), "cpu": re.sub(r"\((R|TM)\)| CPU| Processor| with .*| w/ .*|@.*", "", cpu[1]).strip() if cpu else "", "cores": os.cpu_count(),
            "busy": self.busy(), "warmth": self.warmth(), "memory": mem.get("MemTotal", 0), "used": mem.get("MemTotal", 0) - mem.get("MemAvailable", 0),
            "room": room.f_blocks * room.f_frsize, "free": room.f_bavail * room.f_frsize, "disk": self.disk(), "band": "6" if band > 5900 else "5" if band > 4900 else "2.4" if band else "",
            "up": int(float((word("/proc/uptime") or "0").split()[0])), "live": self.live()}

    def live(self):
        return LIVE.exists()

    def check(self, what):
        """Tests the drive or the internet. Returns what to say."""
        if what == "drive":
            f, part, size = self.data / ".check", os.urandom(4 << 20), 64
            try:
                t = time.monotonic()
                with open(f, "wb") as o:
                    for _ in range(size // 4):
                        o.write(part)
                    o.flush()
                    os.fsync(o.fileno())
                    os.posix_fadvise(o.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)
                wrote, t = size / (time.monotonic() - t), time.monotonic()
                with open(f, "rb") as i:
                    good = all(i.read(len(part)) == part for _ in range(size // 4))
                return {"ok": good, "say": f"Wrote {wrote:.0f} and read {size / (time.monotonic() - t):.0f} MB a second"} if good else {"ok": False, "say": "What was read is not what was written"}
            except OSError:
                return {"ok": False, "say": "It could not be written"}
            finally:
                f.unlink(missing_ok=True)
        if what == "net":
            w = self.wifi()
            try:
                t = time.monotonic()
                socket.create_connection(("raw.githubusercontent.com", 443), timeout=6).close()
                ms = round((time.monotonic() - t) * 1000)
            except OSError:
                return {"ok": False, "say": f"Wi-Fi is there, but no internet ({w['signal']}% signal)" if w else "Not connected"}
            return {"ok": True, "say": f"{str(w['signal']) + '% signal, ' if w else 'By cable, '}an answer in {ms} ms"}
        return None

    def installer(self, **ask):
        """Asks the installer something. It runs on its own, and only when the laptop was started from a stick."""
        try:
            with socket.socket(socket.AF_UNIX) as s:
                s.settimeout(30)
                s.connect(DOOR)
                s.sendall(json.dumps(ask).encode() + b"\n")
                return json.loads(s.makefile("rb").readline())
        except (OSError, ValueError):
            return {"error": "The installer is not there."}

    def wifi(self):
        for line in (run("nmcli", "-t", "-f", "IN-USE,SSID,SIGNAL", "dev", "wifi", "list", "--rescan", "no") or "").splitlines():
            used, name, signal = (fields(line) + [""] * 3)[:3]
            if used == "*":
                return {"name": name, "signal": int(signal or 0)}
        return None

    def status(self):
        with ThreadPoolExecutor(4) as all_at_once:  # each of these takes a moment, so they are not asked one after another
            level, wifi, net = [x.result() for x in [
                all_at_once.submit(run, "wpctl", "get-volume", "@DEFAULT_AUDIO_SINK@"),
                all_at_once.submit(self.wifi), all_at_once.submit(run, "nmcli", "-t", "networking", "connectivity")]]
        level = re.search(r"([\d.]+)", level or "")
        return {"battery": self.battery(), "wifi": wifi, "online": (net or "").strip() == "full",
                "sound": round(float(level[1]) * 100) if level else None, "light": self.lit(), "zone": self.zone()}

    def sound(self, pct):
        run("wpctl", "set-volume", "@DEFAULT_AUDIO_SINK@", f"{max(0, min(100, pct)) / 100:.2f}")

    def lamp(self):
        """The folder of the light behind the screen, or None. With more than one, the order is the one Linux recommends."""
        order = {"firmware": 0, "platform": 1, "raw": 2}
        all_of_them = sorted(LIGHTS.glob("*"), key=lambda d: (order.get(word(d / "type"), 3), d.name))
        return next((d for d in all_of_them if int(word(d / "max_brightness", "0") or 0) > 0), None)

    def lit(self):
        """How bright the screen is, or None when it cannot be changed here, so there is no slider that does nothing."""
        d = self.lamp()
        return round(int(word(d / "brightness", "0")) / int(word(d / "max_brightness")) * 100) if d and self.dark < 3 else None

    def light(self, pct):
        """Only root may write the brightness, but whoever sits at the screen may ask the login service to do it."""
        d = self.lamp()
        if not d:
            return False
        want = round(max(5, min(100, pct)) / 100 * int(word(d / "max_brightness")))  # never fully dark
        who = (run("loginctl", "show-seat", "seat0", "-p", "ActiveSession", "--value") or "").strip()
        where = (run("busctl", "--json=short", "call", "org.freedesktop.login1", "/org/freedesktop/login1", "org.freedesktop.login1.Manager", "GetSession", "s", who) or "") if who else ""
        path = re.search(r"/org/freedesktop/login1/session/\w+", where)
        done = path and run("busctl", "call", "org.freedesktop.login1", path[0], "org.freedesktop.login1.Session", "SetBrightness", "ssu", "backlight", d.name, str(max(1, want))) is not None
        self.dark = 0 if done else self.dark + 1
        return bool(done)

    def power(self, what):
        do = {"sleep": "suspend", "off": "poweroff", "restart": "reboot"}.get(what)
        if do:
            subprocess.Popen(["systemctl", do], stdin=subprocess.DEVNULL)
        return bool(do)

    def networks(self):
        """Networks around here, strongest first, one line per name."""
        out, known = {}, {}
        for line in (run("nmcli", "-t", "-f", "NAME,TYPE", "con", "show") or "").splitlines():
            name, kind = (fields(line) + [""])[:2]
            if "wireless" in kind:
                known[name] = True
        for line in (run("nmcli", "-t", "-f", "IN-USE,SSID,SIGNAL,SECURITY", "dev", "wifi", "list", "--rescan", "yes", wait=30) or "").splitlines():
            used, name, signal, lock = (fields(line) + [""] * 4)[:4]
            if name and (name not in out or int(signal or 0) > out[name]["signal"] or used == "*"):
                out[name] = {"name": name, "signal": int(signal or 0), "locked": bool(lock and lock != "--"), "here": used == "*" or out.get(name, {}).get("here", False), "known": name in known}
        return sorted(out.values(), key=lambda n: (not n["here"], -n["signal"]))

    def join(self, name, password):
        """'' when it worked, or what to tell the parent."""
        known = any(n["name"] == name and n["known"] for n in self.networks())
        if known and not password:
            return "" if run("nmcli", "-w", "30", "con", "up", "id", name, wait=40) is not None else "It did not connect. Try the password again."
        if known:
            run("nmcli", "con", "delete", "id", name)
        if run("nmcli", "-w", "30", "dev", "wifi", "connect", name, *(["password", password] if password else []), wait=40) is not None:
            return ""
        run("nmcli", "con", "delete", "id", name)
        return "It did not connect. Check the password."

    def forget(self, name):
        run("nmcli", "con", "delete", "id", name)

    def addresses(self):
        found = re.findall(r"IP4\.ADDRESS\[\d+\]:([\d.]+)/", run("nmcli", "-t", "-f", "IP4.ADDRESS", "dev", "show") or "")
        return [a for a in found if not a.startswith("127.")]

    def zone(self):
        try:
            return self.zone_file.read_text().strip()
        except OSError:
            return "UTC"

    def zones(self):
        try:
            return sorted(line.split("\t")[2].strip() for line in (ZONES / "zone.tab").read_text().splitlines() if line and line[0] != "#")
        except OSError:
            return []

    def set_zone(self, zone):
        if zone not in self.zones():
            return False
        self.zone_file.write_text(zone)
        return run("timedatectl", "set-timezone", zone) is not None

    def refresh(self):
        """Closes the window and IchuOs; the system starts both again, with the newest version."""
        subprocess.Popen(["pkill", "-u", "ichu", "-x", "cage"], stdin=subprocess.DEVNULL)
