"""The AppStore from end to end: AppStore/tools/store.mjs publishes into a pretend store, and IchuOs installs from it."""
import base64, gzip, json, os, pathlib, shutil, subprocess, tempfile, unittest

import ichuos, receive
from claude_apps import Broken
import market
from market import Market
from test_ichuos import STARTERS, Case as Base

REPO = pathlib.Path(__file__).parent.parent / "AppStore"


class MarketCase(Base):
    def setUp(self):
        self.repo = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.repo.name) / "AppStore"
        for d in ("template", "tools", "kit"):
            shutil.copytree(REPO / d, self.root / d)
        (self.root / "tools" / "store.pub").unlink(missing_ok=True)
        (self.root / "README.md").write_text("<!-- apps -->\n<!-- /apps -->\n", encoding="utf8")
        (self.root / "apps").mkdir()
        self.make("one")
        self.make("two")
        self.assertIn("published", self.tool("publish"))
        self.online, self.asked, self.system = True, [], "6.0.0"
        super().setUp()
        self.srv.store.data.pop("moved", None)
        self.boot()

    def boot(self):
        self.srv.shutdown()
        self.srv.server_close()
        make = lambda store, shelf: Market(store, shelf, "", (self.root / "tools" / "store.pub").read_text().strip(), self.get, self.system, lambda: self.now, self.root / "no-starter")
        self.srv = ichuos.make_server(self.dir.name, port=0, guard=ichuos.Guard(lambda: self.now), market=make)
        self.port = self.srv.server_address[1]
        import threading
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def tearDown(self):
        super().tearDown()
        self.repo.cleanup()

    def get(self, path, most):
        self.asked.append(path)
        if not self.online:
            raise OSError("offline")
        return (self.root / "store" / path).read_bytes()

    def tool(self, *a, ok=True):
        r = subprocess.run(["node", REPO / "tools" / "store.mjs", *a], capture_output=True, text=True, encoding="utf8",
                           env=os.environ | {"ICHUOS_STORE_DIR": str(self.root), "ICHUOS_STORE_KEY": str(self.root.parent / "store.key")})
        self.assertEqual(r.returncode == 0, ok, r.stdout + r.stderr)
        return r.stdout + r.stderr

    def make(self, name, /, **change):
        d = self.root / "apps" / name
        if not d.exists():
            shutil.copytree(self.root / "template", d)
        card = json.loads((d / "app.json").read_text(encoding="utf8"))
        card.pop("draft", None)
        (d / "app.json").write_text(json.dumps(card | {"name": name.title()} | change), encoding="utf8")
        return d

    def release(self, name, how="fix", **change):
        self.tool("bump", name, how, "Better now")
        if change:
            self.make(name, **change)
        with open(self.root / "apps" / name / "index.html", "a", encoding="utf8") as f:
            f.write("<!-- newer -->")
        self.tool("publish")
        self.now += 700

    def have(self):
        return {a["id"]: a["version"] for a in json.loads(self.call("GET", "/api/apps")[1])["apps"]}

    def test_get_then_update(self):
        s, r = self.post("/api/market", {})
        self.assertEqual((s, [a["id"] for a in r["store"]], r["apps"], r["why"]), (200, ["one", "two"], [], ""))
        self.assertIn(b"<svg", self.call("GET", "/store/one.svg?6.0.0")[1])
        self.assertEqual(self.call("GET", "/apps/one/index.html")[0], 404)
        s, r = self.post("/api/get", {"id": "one"})
        self.assertEqual((s, [(a["id"], a["version"]) for a in r["apps"]]), (200, [("one", "6.0.0")]))
        self.assertEqual(self.call("GET", "/apps/one/index.html")[0], 200)
        self.release("one", "feature")
        self.release("two")
        self.assertEqual(self.post("/api/market", {})[1]["done"], [])  # an app is open: nothing changes
        self.assertEqual(self.have(), {"one": "6.0.0"})
        self.assertEqual(self.post("/api/market", {"update": True})[1]["done"], ["One"])
        self.assertEqual(self.have(), {"one": "6.1.0"})  # and Two, which the child does not have, is not downloaded
        self.assertIn(b"newer", self.call("GET", "/apps/one/index.html")[1])

    def test_works_without_internet_after_that(self):
        self.post("/api/market", {})
        self.post("/api/get", {"id": "one"})
        self.online, self.now = False, self.now + 9999
        self.boot()
        s, r = self.post("/api/market", {"update": True})
        self.assertEqual((s, [a["id"] for a in r["store"]], r["why"]), (200, ["one", "two"], ""))
        self.assertEqual(self.call("GET", "/apps/one/index.html")[0], 200)
        self.assertEqual(self.post("/api/get", {"id": "two"}), (503, {"error": "no internet"}))
        self.assertEqual(self.have(), {"one": "6.0.0"})

    def test_a_false_list_or_app_is_refused(self):
        self.post("/api/market", {})
        good = (self.root / "store" / "catalog.json").read_bytes()
        self.now += 700
        (self.root / "store" / "catalog.json").write_bytes(good.replace(b"Two", b"Bad"))
        self.assertIn("wrong seal", self.post("/api/market", {})[1]["why"])
        (self.root / "store" / "catalog.json").write_bytes(b"<html>hello</html>")
        self.assertIn("cannot be read", self.post("/api/market", {})[1]["why"])
        (self.root / "store" / "catalog.json").write_bytes(good)
        self.assertEqual(self.post("/api/market", {})[1]["why"], "")
        f = self.root / "store" / "packages" / "one-6.0.0.ichu"
        f.write_bytes(f.read_bytes()[:-1] + b"x")
        self.assertEqual(self.post("/api/get", {"id": "one"})[0], 409)
        self.assertEqual(self.have(), {})
        self.assertIn("changed after it was published", self.tool("check", ok=False))

    def test_an_old_list_cannot_come_back(self):
        old = (self.root / "store" / "catalog.json").read_bytes()
        self.release("one")
        self.post("/api/market", {})
        self.now += 700
        (self.root / "store" / "catalog.json").write_bytes(old)
        self.assertIn("old list", self.post("/api/market", {})[1]["why"])
        self.post("/api/get", {"id": "one"})
        self.assertEqual(self.have(), {"one": "6.0.1"})

    def test_an_older_ichuos_keeps_what_fits(self):
        self.release("one", "big", needs="7.0")
        self.release("two")
        self.post("/api/market", {})
        self.assertEqual({a["id"]: a["version"] for a in self.post("/api/market", {})[1]["store"]}, {"one": "6.0.0", "two": "6.0.1"})
        self.post("/api/get", {"id": "one"})
        self.assertEqual(self.have(), {"one": "6.0.0"})

    def test_asking_removing_and_a_new_laptop(self):
        self.post("/api/market", {})
        self.setup_pin()
        self.post("/api/unlock", {"pin": "2580"})
        self.post("/api/parent", {"ask": 1})
        self.post("/api/lock")
        self.assertEqual(self.post("/api/get", {"id": "one"})[0], 401)
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/get", {"id": "one"})[0], 200)
        self.post("/api/kid", {"got": ["c-one", "c-two"]})
        self.assertEqual(self.post("/api/market", {"update": True})[1]["done"], ["Two"])  # wanted, but not on this computer
        r = self.post("/api/app", {"id": "two", "do": "remove"})[1]
        self.assertEqual(([a["id"] for a in r["store"]], [a["id"] for a in r["off"]]), (["one"], ["two"]))
        self.assertEqual(self.post("/api/market", {"update": True})[1]["done"], [])
        self.assertEqual(self.post("/api/get", {"id": "two"})[0], 409)
        r = self.post("/api/app", {"id": "two", "do": "back"})[1]
        self.assertEqual(([a["id"] for a in r["store"]], r["off"]), (["one", "two"], []))

    def test_copies_from_before_the_store(self):
        for n in ("one", "two", "own"):
            d = pathlib.Path(self.dir.name) / "apps" / n
            shutil.copytree(self.root / "template", d)
            card = json.loads((d / "app.json").read_text(encoding="utf8"))
            (d / "app.json").write_text(json.dumps({k: card[k] for k in ("name", "about", "group", "skills", "colors")}), encoding="utf8")
            (d / "index.html").write_text("<script src=/kit/ichu.js></script>", encoding="utf8")
            self.srv.store.data.setdefault("apps", {})[n] = "x"
        self.srv.store.data["kid"]["got"] = ["c-one", "c-own"]
        self.srv.store.save()
        self.boot()
        self.assertEqual(self.have(), {"one": "0.0.0", "own": "0.0.0"})
        self.assertEqual(self.call("GET", "/kit/ichu.js")[0], 200)
        self.assertEqual(self.post("/api/market", {"update": True})[1]["done"], ["One"])
        self.assertEqual(self.have(), {"one": "6.0.0", "own": "0.0.0"})

    def test_starter_apps_need_no_internet(self):
        self.online, market.STARTERS = False, STARTERS
        self.addCleanup(setattr, market, "STARTERS", ())
        with tempfile.TemporaryDirectory() as d:
            srv = ichuos.make_server(d, port=0)  # with what really comes with IchuOs
            self.assertEqual(sorted(a["id"] for a in srv.market.shelf.ready()), sorted(STARTERS))
            srv.market.shelf.remove("math")
            srv.server_close()
            srv = ichuos.make_server(d, port=0)
            self.assertNotIn("math", [a["id"] for a in srv.market.shelf.ready()])
            srv.server_close()

    def test_progress_moves_along_once(self):
        kid = {"stars": 7, "got": ["babies", "pop"], "days": {"2026-12-12": {"math": 60, "c-robo-coder": 5}}, "ans": {"2026-12-12": {"math": {"Adding up to 10": [8, 10]}}},
               "miss": {"clock": [["Half past 3", "1:00", "3:30"]]}, "run": {"math|Adding up to 10": [1, 0]}, "due": [{"a": "spelling", "s": "3-letter words", "q": "c_t", "g": "o", "r": "a", "n": 0, "on": "2026-12-13"}],
               "lvl": {"math": {"l": 1, "run": [1]}, "clock": {"l": 2, "run": []}}, "clk": "play", "look": {"dark": True}, "dot": 3, "paint": {"Rocket": ["#f0343c"]}, "page": 1, "last": ["clock", "why"], "asks": ["maze"], "saved": {"dino-dinner": 1}, "made": []}
        parent = {"name": "Mia", "hide": ["calendar"], "cap": {"math": 15}, "lvl": {"spelling": "hard"}, "focus": "math|Adding with a carry", "ask": 1}
        self.srv.store.data |= {"kid": json.loads(json.dumps(kid)), "parent": parent}
        self.srv.store.data.pop("moved", None)
        self.srv.store.save()
        for _ in range(2):
            self.boot()
            k, p = self.srv.store.data["kid"], self.srv.store.data["parent"]
            self.assertEqual(k["got"], ["c-math", "c-clock", "c-calendar", "c-spelling", "c-dot-to-dot", "c-coloring", "c-baby-animals", "c-balloon-pop"])
            self.assertEqual((k["days"], k["ans"]), ({"2026-12-12": {"c-math": 60, "c-robo-coder": 5}}, {"2026-12-12": {"c-math": {"Adding up to 10": [8, 10]}}}))
            self.assertEqual((list(k["miss"]), list(k["run"]), k["due"][0]["a"], k["last"], k["asks"], k["stars"]), (["c-clock"], ["c-math|Adding up to 10"], "c-spelling", ["c-clock", "why"], ["c-robo-maze"], 7))
            self.assertEqual(k["saved"], {"math": {"l": 1, "run": [1]}, "clock": {"l": 2, "run": [], "clk": "play", "look": {"dark": True}}, "dot-to-dot": {"dot": 3}, "coloring": {"page": 1, "paint": {"Rocket": ["#f0343c"]}}, "dino-dinner": 1})
            self.assertFalse({"lvl", "clk", "look", "dot", "paint", "page", "made"} & set(k))
            self.assertEqual((p["hide"], p["cap"], p["lvl"], p["focus"], p["ask"]), (["c-calendar"], {"c-math": 15}, {"c-spelling": "hard"}, "c-math|Adding with a carry", 1))
        self.assertEqual(json.loads((pathlib.Path(self.dir.name) / "before-6.1.json").read_text(encoding="utf8"))["kid"], kid)

    def test_a_new_ichuos_from_the_store(self):
        parcel = pathlib.Path(self.repo.name) / "ichuos.ichu"
        files = {"app/ichuos.py": b"1", "app/web/index.html": b"2", "window/main.js": b"3", "version": b"9\n"}
        parcel.write_bytes(gzip.compress(json.dumps({"files": {k: base64.b64encode(v).decode() for k, v in files.items()}}).encode()))
        self.tool("system", str(parcel), "6.9.0", "9", "Something new.")
        self.assertIn("higher number", self.tool("system", str(parcel), "6.9.1", "9", "Again.", ok=False))
        m = self.srv.market
        self.assertIsNone(m.system(8))
        m.look(now=True)
        self.assertEqual((m.system(8)["version"], m.system(9), m.system(0)["build"]), ("6.9.0", None, 9))
        rec = receive.Receiver(self.dir.name + "/w", self.dir.name + "/u", 8)
        rec.take("/update", m.fetch_system(8))
        self.assertEqual(rec.waiting(), 9)
        self.assertRaises(Broken, m.fetch_system, 9)
        f = self.root / "store" / "system" / "ichuos-9.ichu"
        good = f.read_bytes()
        f.write_bytes(good[:-1] + b"x")
        self.assertRaises(Broken, m.fetch_system, 8)
        self.assertIn("changed after it was published", self.tool("check", ok=False))
        f.write_bytes(good)
        self.release("one")  # publishing apps keeps it
        m.look(now=True)
        self.assertEqual(m.system(8)["build"], 9)

    def test_the_tool_protects_published_versions(self):
        with open(self.root / "apps" / "one" / "index.html", "a", encoding="utf8") as f:
            f.write("<!-- sneaky -->")
        self.assertIn("already published", self.tool("publish", ok=False))
        self.tool("bump", "one", "fix", "Sneaky no more")
        self.assertIn("One 6.0.1", self.tool("publish"))
        self.assertEqual(len(list((self.root / "store" / "packages").iterdir())), 3)
        self.assertIn("Everything is already published", self.tool("publish"))
        self.make("one", name="<b>")
        self.assertIn('"name"', self.tool("check", ok=False))

    def test_the_kit_is_the_same_in_both_places(self):
        for a, b in ((REPO / "kit", ichuos.WEB / "kit"), (ichuos.WEB / "kit", REPO / "kit")):
            for f in a.rglob("*"):
                if f.is_file():
                    self.assertEqual(f.read_bytes(), (b / f.relative_to(a)).read_bytes(), f)


for n in dir(Base):
    if n.startswith("test_"):
        setattr(MarketCase, n, None)  # those run in test_ichuos.py
del Base

if __name__ == "__main__":
    unittest.main()


class PagesTest(MarketCase):
    def test_pictures(self):
        """The page of an app: more words and pictures, checked against the seal, and kept for when there is no internet."""
        pages = self.root / "pages"
        pages.mkdir()
        raw = b"RIFF\x10\0\0\0WEBP" + b"x" * 40
        (pages / "one-1.webp").write_bytes(raw)
        (pages / "words.json").write_text(json.dumps({"one": "A longer story."}), encoding="utf8")
        self.assertIn("1 picture", self.tool("publish"))
        self.assertIn("already published", self.tool("publish"))
        self.now += 700
        one = next(a for a in self.post("/api/market", {})[1]["store"] if a["id"] == "one")
        self.assertEqual((one["shots"], one["more"]), (1, "A longer story."))
        s, got = self.call("GET", "/store/one/1.webp")[:2]
        self.assertEqual((s, got), (200, raw))
        self.online = False
        self.assertEqual(self.call("GET", "/store/one/1.webp")[:2], (200, raw))
        for bad in ("one/2", "one/0", "one/x", "two/1", "../1", "one/-1"):
            self.assertEqual(self.call("GET", f"/store/{bad}.webp")[0], 404, bad)
        (self.srv.store.path.parent / "pictures" / "one-1.webp").write_bytes(b"RIFF\x10\0\0\0WEBPbroken")
        self.assertEqual(self.call("GET", "/store/one/1.webp")[0], 404)  # damaged, and no internet to get it again
        self.online = True
        next((self.root / "store" / "pictures").iterdir()).write_bytes(raw + b"!")
        self.assertEqual(self.call("GET", "/store/one/1.webp")[0], 404)  # somebody changed it on the way
