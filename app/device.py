"""The laptop under IchuOs: battery, Wi-Fi, sound, brightness, time zone and power. Only used on the laptop (--laptop)."""
import pathlib, re, subprocess

POWER = pathlib.Path("/sys/class/power_supply")
ZONES = pathlib.Path("/usr/share/zoneinfo")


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


class Laptop:
    def __init__(self, data):
        self.zone_file = pathlib.Path(data) / "zone"

    def battery(self):
        for b in sorted(POWER.glob("BAT*")) if POWER.is_dir() else []:
            try:
                return {"pct": min(100, int((b / "capacity").read_text())), "charging": (b / "status").read_text().strip() in ("Charging", "Full", "Not charging")}
            except (OSError, ValueError):
                continue
        return None

    def wifi(self):
        for line in (run("nmcli", "-t", "-f", "IN-USE,SSID,SIGNAL", "dev", "wifi", "list", "--rescan", "no") or "").splitlines():
            used, name, signal = (fields(line) + [""] * 3)[:3]
            if used == "*":
                return {"name": name, "signal": int(signal or 0)}
        return None

    def status(self):
        level = re.search(r"([\d.]+)", run("wpctl", "get-volume", "@DEFAULT_AUDIO_SINK@") or "")
        light = re.search(r",(\d+)%", run("brightnessctl", "-m", "-c", "backlight") or "")
        return {"battery": self.battery(), "wifi": self.wifi(), "online": (run("nmcli", "-t", "networking", "connectivity") or "").strip() == "full",
                "sound": round(float(level[1]) * 100) if level else None, "light": int(light[1]) if light else None, "zone": self.zone()}

    def sound(self, pct):
        run("wpctl", "set-volume", "@DEFAULT_AUDIO_SINK@", f"{max(0, min(100, pct)) / 100:.2f}")

    def light(self, pct):
        run("brightnessctl", "-q", "-c", "backlight", "set", f"{max(5, min(100, pct))}%")  # never fully dark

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
            return sorted(line.split("\t")[2].strip() for line in (ZONES / "zone1970.tab").read_text().splitlines() if line and line[0] != "#")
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
