"""Apps that Claude makes on the parent's computer.

Apps come from the AppStore on the internet (market.py). While one is being made, they can also come from a folder. IchuOs
uses its own copy, so a half-finished change or a deleted folder does not break what the child plays. The parent can remove one.
"""
import hashlib, json, pathlib, re, shutil

KINDS = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
         ".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".woff2": "font/woff2"}
OS = "6.3.0"  # this IchuOs
MAX_FILES, MAX_BYTES = 200, 20_000_000
ID = re.compile(r"[a-z][a-z0-9-]{1,29}")
PLAIN = re.compile(r"[^<>&\"`\\\x00-\x1f]+")  # these texts are shown inside IchuOs's own pages


class Broken(Exception):
    """Says in plain words why an app cannot be used."""


def files_of(folder):
    out, size = [], 0
    for p in sorted(folder.rglob("*")):
        rel = p.relative_to(folder).as_posix()
        if p.is_symlink():
            raise Broken(f"{rel} is a link to somewhere else")
        if p.is_dir() or rel == "CHANGES.md":
            continue
        if p.suffix.lower() not in KINDS or any(part.startswith(".") for part in p.relative_to(folder).parts):
            raise Broken(f"{rel} is not a kind of file an app may have")
        size += p.stat().st_size
        out.append((rel, p))
        if len(out) > MAX_FILES or size > MAX_BYTES:
            raise Broken(f"it is too big (at most {MAX_FILES} files and {MAX_BYTES // 1_000_000} MB)")
    return out


def stamp(folder):
    """Changes when any file in the app changes."""
    h = hashlib.sha256()
    for rel, p in files_of(folder):
        data = p.read_bytes()
        h.update(f"{rel}\0{len(data)}\0".encode())
        h.update(data)
    return h.hexdigest()[:24]


def parts(v):
    return tuple((*map(int, v.split(".")), 0, 0))[:3]


def text(d, key, most):
    v = d.get(key)
    if not isinstance(v, str) or not v.strip() or len(v) > most or not PLAIN.fullmatch(v):
        raise Broken(f'"{key}" in app.json must be plain text of at most {most} letters')
    return v.strip()


seen = {}  # folder: (what its files looked like, the card), because reading every app again takes a second on Windows


def read(folder):
    """The app's card, checked. Raises Broken when something is wrong."""
    now = []
    for rel, p in files_of(folder):
        s = p.stat()
        now.append((rel, s.st_size, s.st_mtime_ns, s.st_ctime_ns, s.st_ino))
    if folder not in seen or seen[folder][0] != now:
        seen[folder] = (now, check(folder))
    return dict(seen[folder][1])


def check(folder):
    if not ID.fullmatch(folder.name):
        raise Broken("the folder name must be small letters, numbers and dashes")
    names = {rel for rel, _ in files_of(folder)}
    for need in ("app.json", "index.html", "icon.svg"):
        if need not in names:
            raise Broken(f"{need} is missing")
    try:
        d = json.loads((folder / "app.json").read_text(encoding="utf8"))
    except ValueError:
        raise Broken("app.json cannot be read") from None
    if not isinstance(d, dict):
        raise Broken("app.json cannot be read")
    colors = d.get("colors")
    if not (isinstance(colors, list) and len(colors) == 2 and all(isinstance(c, str) and re.fullmatch(r"#[0-9a-f]{6}", c) for c in colors)):
        raise Broken('"colors" in app.json must be two colors such as "#3fd08a"')
    if d.get("group") not in ("Learn", "Programming", "Play", "Create"):
        raise Broken('"group" in app.json must be Learn, Programming, Play or Create')
    skills = d.get("skills", [])
    if not isinstance(skills, list) or len(skills) > 8:
        raise Broken('"skills" in app.json must be a list of at most 8')
    skills = [text({"skills": s}, "skills", 40) for s in skills]
    if d["group"] in ("Learn", "Programming") and not skills:
        raise Broken("a Learn or Programming app must name the skills it teaches")
    if not re.search(r"/kit/(\d+/)?ichu\.js", (folder / "index.html").read_text(encoding="utf8")):
        raise Broken("index.html does not load /kit/6/ichu.js")
    version, needs = d.get("version", "0.0.0"), d.get("needs", "6.0")  # apps from before the AppStore had versions say nothing
    if not isinstance(version, str) or not re.fullmatch(r"\d{1,4}(\.\d{1,4}){2}", version) or not isinstance(needs, str) or not re.fullmatch(r"\d{1,4}\.\d{1,4}", needs):
        raise Broken('"version" and "needs" in app.json must look like 6.0.0 and 6.0')
    if parts(needs) > parts(OS) or d.get("uses"):
        raise Broken("it needs a newer IchuOs")
    return {"id": folder.name, "name": text(d, "name", 16), "about": text(d, "about", 90), "group": d["group"], "skills": skills, "colors": colors, "v": stamp(folder), "draft": d.get("draft") is True, "version": version, "levels": d.get("levels") == 3}


def rules(origin, base):
    """What the browser lets an app do: run its own files, and nothing else. No network, no forms, no leaving."""
    own, kit = f"{origin}{base}", f"{origin}/kit/"
    return (f"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' {own} {kit}; style-src 'unsafe-inline' {own} {kit}; img-src data: blob: {own} {kit}; "
            f"media-src data: blob: {own}; font-src {own} {kit}; connect-src 'none'; worker-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors {origin}")


class Shelf:
    """IchuOs's own copies of apps. They come from the AppStore (market.py), or from a folder while an app is being tested."""

    def __init__(self, store, folder, drafts=False):
        self.drafts = drafts  # also show apps that say "draft": true, for shell/try-app.mjs
        self.store, self.source = store, pathlib.Path(folder)
        self.mine = store.path.parent / "apps"

    def ready(self):
        out = []
        for name in self.store.data.get("apps", {}):
            try:
                out.append(read(self.mine / name))
            except (Broken, OSError):
                continue  # a damaged copy is left out; stock() repairs it
        return out

    def look(self):
        """The folder now: apps to copy, apps the parent removed, and the ones that cannot be used with the reason."""
        have, no, new, off, broken = {a["id"]: a for a in self.ready()}, self.store.data.get("declined", {}), [], [], []
        for f in sorted(self.source.iterdir()) if self.source.is_dir() else []:
            if not f.is_dir() or f.name.startswith(("_", ".")):
                continue
            try:
                a = read(f)
                if a["draft"] and not self.drafts:
                    continue  # still being made; an older copy stays in the AppStore
                if a["id"] in no:
                    off.append(a)
                elif a["id"] not in have or a["v"] != have[a["id"]]["v"] and parts(a["version"]) >= parts(have[a["id"]]["version"]):
                    new.append(a)
            except (Broken, OSError, UnicodeDecodeError) as e:
                broken.append({"id": f.name[:40], "why": str(e) if isinstance(e, Broken) else "its files cannot be read"})
        return {"new": new, "off": off, "broken": broken}

    def stock(self):
        """Puts every new and changed app into the AppStore. Returns what it found."""
        found = self.look()
        for a in found["new"]:
            try:
                self.add(a["id"], a["v"])
            except (Broken, OSError):
                continue  # it is being changed right now; the next look takes it
        return {"off": found["off"], "broken": found["broken"]}

    def add(self, name, v):
        """Copies the app, then checks that the copy is complete."""
        src, new = self.source / name, self.mine / f".new-{name}"
        shutil.rmtree(new, ignore_errors=True)
        read(src)
        shutil.copytree(src, new / name, copy_function=shutil.copyfile)
        try:
            card = read(new / name)
            if card["v"] != v:
                raise Broken("it changed a moment ago. Try again")
            self.place(new / name, card)
        finally:
            shutil.rmtree(new, ignore_errors=True)

    def place(self, stage, card):
        """Puts a complete, checked copy where the old one was."""
        name, old = card["id"], self.mine / f".old-{card['id']}"
        shutil.rmtree(old, ignore_errors=True)
        if (self.mine / name).exists():
            (self.mine / name).rename(old)
        try:
            stage.rename(self.mine / name)
        except OSError:
            if old.exists():
                old.rename(self.mine / name)
            raise
        shutil.rmtree(old, ignore_errors=True)
        self.store.data.setdefault("apps", {})[name] = card["v"]
        self.store.data.get("declined", {}).pop(name, None)
        self.store.save()

    def drop(self, name):
        """Takes the copy away. The app can be downloaded again."""
        self.store.data.get("apps", {}).pop(name, None)
        self.store.save()
        shutil.rmtree(self.mine / name, ignore_errors=True)

    def remove(self, name):
        """The parent does not want this app: it also leaves the AppStore, until it is put back."""
        self.store.data.setdefault("declined", {})[name] = 1
        self.drop(name)

    def file(self, name, rest):
        """One file of an app as (bytes, kind), or None."""
        if not ID.fullmatch(name) or name not in self.store.data.get("apps", {}):
            return None
        base = (self.mine / name).resolve()
        f = (base / (rest or "index.html")).resolve()
        if not f.is_relative_to(base) or not f.is_file() or f.suffix.lower() not in KINDS:
            return None
        return f.read_bytes(), KINDS[f.suffix.lower()]
