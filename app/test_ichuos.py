import shutil, http.client, json, pathlib, tempfile, threading, unittest, unittest.mock
import device, ichuos, market, receive

STARTERS, market.STARTERS = market.STARTERS, ()  # no apps but the ones a test makes


class Case(unittest.TestCase):
    def setUp(self):
        self.now = 1000.0
        self.dir = tempfile.TemporaryDirectory()
        self.srv = ichuos.make_server(self.dir.name, port=0, guard=ichuos.Guard(lambda: self.now), apps=pathlib.Path(self.dir.name) / "new")
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.cookie = ""

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        self.dir.cleanup()

    def call(self, method, path, body=None, **headers):
        c = http.client.HTTPConnection("127.0.0.1", self.port)
        h = {"Content-Type": "application/json", "Cookie": self.cookie} | {k.replace("_", "-"): v for k, v in headers.items()}
        c.request(method, path, json.dumps(body) if body is not None else None, h)
        r = c.getresponse()
        raw = r.read()
        self.headers = r.headers
        if r.headers.get("Set-Cookie"):
            self.cookie = r.headers["Set-Cookie"].split(";")[0]
        c.close()
        return r.status, raw

    def post(self, path, body=None, **h):
        s, raw = self.call("POST", path, body or {}, **h)
        return s, json.loads(raw)

    def setup_pin(self):
        self.assertEqual(self.post("/api/setup", {"name": "Mia", "pin": "2580"})[0], 200)

    def test_setup_only_once(self):
        self.assertEqual(self.post("/api/setup", {"name": "Mia", "pin": "12"})[0], 400)
        self.assertEqual(self.post("/api/setup", {"name": " ", "pin": "1234"})[0], 400)
        self.setup_pin()
        self.assertEqual(self.post("/api/setup", {"name": "Kid", "pin": "1111"})[0], 409)
        self.assertEqual(self.post("/api/unlock", {"pin": "2580"})[0], 200)

    def test_parent_settings_need_pin(self):
        self.setup_pin()
        for p in ("/api/parent", "/api/pin"):
            self.assertEqual(self.post(p, {"wk": 999, "pin": "1111"})[0], 401)
        self.assertEqual(self.post("/api/unlock", {"pin": "0000"})[0], 403)
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/parent", {"wk": 30})[0], 200)
        old = self.cookie
        self.post("/api/lock")
        self.cookie = old
        self.assertEqual(self.post("/api/parent", {"wk": 99})[0], 401)
        self.assertEqual(self.srv.store.data["parent"], {"wk": 30})

    def test_session_expires(self):
        self.setup_pin()
        self.post("/api/unlock", {"pin": "2580"})
        self.now += ichuos.SESSION + 1
        self.assertEqual(self.post("/api/parent", {})[0], 401)

    def test_guessing_is_slowed(self):
        self.setup_pin()
        for _ in range(4):
            self.assertEqual(self.post("/api/unlock", {"pin": "0000"}), (403, {"wait": 0}))
        self.assertEqual(self.post("/api/unlock", {"pin": "0000"}), (403, {"wait": 30}))
        self.assertEqual(self.post("/api/unlock", {"pin": "2580"})[0], 429)
        self.now += 31
        self.assertEqual(self.post("/api/unlock", {"pin": "0000"}), (403, {"wait": 60}))
        self.now += 61
        self.assertEqual(self.post("/api/unlock", {"pin": "2580"})[0], 200)

    def test_child_cannot_add_apps_when_asking_is_on(self):
        self.setup_pin()
        self.post("/api/kid", {"got": ["babies"]})
        self.post("/api/unlock", {"pin": "2580"})
        self.post("/api/parent", {"ask": 1})
        self.post("/api/lock")
        self.assertEqual(self.post("/api/kid", {"got": ["babies", "maze"]})[1]["got"], ["babies"])
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/kid", {"got": ["babies", "maze"]})[1]["got"], ["babies", "maze"])

    def test_other_websites_are_refused(self):
        self.setup_pin()
        self.assertEqual(self.post("/api/kid", {}, Origin="http://evil.example")[0], 403)
        self.assertEqual(self.call("GET", "/", Host="evil.example")[0], 403)
        self.assertEqual(self.call("POST", "/api/kid", {}, Content_Type="text/plain")[0], 400)

    def test_pin_is_never_stored_or_sent_plain(self):
        self.setup_pin()
        page = self.call("GET", "/")[1].decode()
        self.assertNotIn("2580", self.srv.store.path.read_text())
        self.assertNotIn("hash", page.split('id="state"')[1][:400])

    def test_state_cannot_break_out_of_the_page(self):
        self.setup_pin()
        self.post("/api/kid", {"x": "</script><b>"})
        self.assertNotIn(b"</script><b>", self.call("GET", "/")[1])

    def test_files_outside_web_are_not_served(self):
        for p in ("/../ichuos.py", "/%2e%2e/ichuos.py", "/js/../../ichuos.py", "/..\\ichuos.py"):
            self.assertEqual(self.call("GET", p)[0], 404, p)

    def test_survives_restart_and_a_damaged_file(self):
        self.setup_pin()
        self.post("/api/kid", {"stars": 3})
        self.post("/api/kid", {"stars": 4})
        self.assertEqual(ichuos.Store(self.dir.name).data["kid"]["stars"], 4)
        self.srv.store.path.write_text("{broken")
        again = ichuos.Store(self.dir.name)
        self.assertEqual(again.data["kid"]["stars"], 3)
        self.assertTrue(again.pin_ok("2580"))
        self.srv.store.path.with_suffix(".bak").write_text("{broken")
        with self.assertRaises(SystemExit):
            ichuos.Store(self.dir.name)

    def test_site_list_for_the_window(self):
        sites = lambda: json.loads(self.call("GET", "/api/sites")[1])["sites"]
        self.assertEqual(sites(), [])
        self.setup_pin()
        self.assertIn("pbskids.org", sites())
        self.post("/api/unlock", {"pin": "2580"})
        self.post("/api/parent", {"sites": [{"u": "nasa.gov", "n": "NASA"}, "junk", {"u": 5}]})
        self.assertEqual(sites(), ["nasa.gov"])
        self.post("/api/parent", {"sites": [{"u": "nasa.gov", "n": "NASA"}], "hide": ["browser"]})
        self.assertEqual(sites(), [])
        self.post("/api/parent", {"sites": []})
        self.assertEqual(sites(), [])

    def make_app(self, folder="dino", **change):
        d = pathlib.Path(self.dir.name) / "new" / folder
        d.mkdir(parents=True, exist_ok=True)
        card = {"name": "Dino", "about": "Feed the dino.", "group": "Learn", "skills": ["Counting"], "colors": ["#3fd08a", "#0f9a63"]} | change
        (d / "app.json").write_text(json.dumps(card), encoding="utf8")
        (d / "index.html").write_text("<script src=/kit/ichu.js></script>one", encoding="utf8")
        (d / "icon.svg").write_text("<svg/>", encoding="utf8")
        return d

    def unlock(self):
        self.setup_pin()
        self.post("/api/unlock", {"pin": "2580"})

    def in_store(self):
        return [a["id"] for a in json.loads(self.call("GET", "/api/apps")[1])["apps"]]

    def test_an_app_goes_into_the_store_by_itself(self):
        d = self.make_app()
        self.setup_pin()
        self.assertEqual(self.post("/api/newapps")[0], 401)
        self.assertEqual(self.post("/api/app", {"id": "dino", "do": "remove"})[0], 401)
        self.assertEqual(self.in_store(), ["dino"])
        self.assertIn(b"one", self.call("GET", "/apps/dino/index.html")[1])
        self.assertIn("connect-src 'none'", self.headers["Content-Security-Policy"])
        self.assertTrue(self.headers["Content-Security-Policy"].startswith("sandbox allow-scripts;"))
        # A change while it is a draft stays out; after that it replaces the old one.
        card = (d / "app.json").read_text(encoding="utf8")
        (d / "app.json").write_text(card[:-1] + ', "draft": true}', encoding="utf8")
        (d / "index.html").write_text("<script src=/kit/ichu.js></script>two", encoding="utf8")
        self.in_store()
        self.assertIn(b"one", self.call("GET", "/apps/dino/index.html")[1])
        (d / "app.json").write_text(card, encoding="utf8")
        self.in_store()
        self.assertIn(b"two", self.call("GET", "/apps/dino/index.html")[1])
        # A broken change or a deleted folder does not take it away.
        (d / "icon.svg").unlink()
        self.assertEqual(self.in_store(), ["dino"])
        shutil.rmtree(d)
        self.assertEqual(self.in_store(), ["dino"])
        self.assertEqual(len(ichuos.Store(self.dir.name).data["apps"]), 1)

    def test_removed_apps_stay_away_until_put_back(self):
        d = self.make_app()
        self.unlock()
        self.assertEqual(self.in_store(), ["dino"])
        r = self.post("/api/app", {"id": "dino", "do": "remove"})[1]
        self.assertEqual((r["apps"], [a["id"] for a in r["off"]]), ([], ["dino"]))
        (d / "more.js").write_text("1")
        self.assertEqual(self.in_store(), [])
        self.assertEqual(self.call("GET", "/apps/dino/index.html")[0], 404)
        r = self.post("/api/app", {"id": "dino", "do": "back"})[1]
        self.assertEqual(([a["id"] for a in r["apps"]], r["off"]), (["dino"], []))

    def test_broken_apps_are_explained(self):
        self.make_app("a-script", name="<img onerror=x>")
        self.make_app("b-group", group="Other")
        self.make_app("c-color", colors=["red", "blue"])
        self.make_app("d-file").joinpath("run.exe").write_text("x")
        self.make_app("e-kit").joinpath("index.html").write_text("hi")
        self.make_app("Bad Name")
        self.make_app("f-skill", skills=[])
        self.make_app("_template")
        self.unlock()
        w = self.post("/api/newapps")[1]
        self.assertEqual(w["apps"], [])
        self.assertEqual(len(w["broken"]), 7)
        self.assertEqual(self.post("/api/app", {"id": "../new", "do": "back"})[0], 409)

    def test_app_files_cannot_reach_out(self):
        self.make_app()
        self.unlock()
        self.in_store()
        for p in ("/apps/dino/../../ichuos.json", "/apps/../ichuos.json", "/apps/dino/%2e%2e/x", "/apps/", "/apps/dino/app.txt", "/try/"):
            self.assertEqual(self.call("GET", p)[0], 404, p)
        self.assertEqual(self.call("GET", "/", Origin="null")[0], 403)
        self.assertEqual(self.post("/api/kid", {}, Origin="null")[0], 403)
        self.assertEqual(self.call("GET", "/apps/dino/index.html", Origin="null")[0], 200)

    def test_asking_covers_these_apps_too(self):
        self.make_app()
        self.unlock()
        self.post("/api/parent", {"ask": 1})
        self.post("/api/lock")
        self.assertEqual(self.post("/api/kid", {"got": ["c-dino", "maze"]})[1]["got"], [])
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/kid", {"got": ["c-dino"]})[1]["got"], ["c-dino"])
        self.post("/api/lock")
        self.assertEqual(self.post("/api/kid", {"got": ["c-dino", "maze"]})[1]["got"], ["c-dino"])

    def test_an_old_window_cannot_undo_a_newer_one(self):
        self.setup_pin()
        self.assertEqual(self.post("/api/kid?rev=0", {"stars": 1})[1]["rev"], 1)
        self.assertEqual(self.post("/api/kid?rev=1", {"stars": 2})[1]["rev"], 2)
        self.assertEqual(self.post("/api/kid?rev=0", {"stars": 0})[0], 409)
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/parent?rev=1", {"wk": 5})[0], 409)
        self.assertEqual(self.post("/api/parent?rev=2", {"wk": 30})[0], 200)
        self.assertEqual((self.srv.store.data["kid"], self.srv.store.data["parent"]), ({"stars": 2}, {"wk": 30}))

    def test_camera_is_blocked(self):
        self.call("GET", "/")
        self.assertIn("camera=()", self.headers["Permissions-Policy"])


class FakeLaptop:
    def __init__(self):
        self.did, self.stick = [], False

    def __getattr__(self, name):
        return lambda *a, **k: (self.did.append((name, *a, *k.values())), {"live": self.stick, "installer": {"ok": True}, "about": {"memory": 1}, "check": {"ok": True, "say": "fine"}, "networks": [], "addresses": ["192.168.1.9"], "zones": ["Europe/Paris"], "join": "", "status": {"battery": None}}.get(name, True))[1]


class LaptopCase(Case):
    """Everything above again with a laptop attached, and what only the laptop has."""

    def setUp(self):
        super().setUp()
        self.srv.shutdown(), self.srv.server_close()
        self.dir2 = pathlib.Path(self.dir.name)
        self.lap = FakeLaptop()
        self.rec = receive.Receiver(self.dir2 / "new", self.dir2 / "update", 3, port=0, host="127.0.0.1")
        self.srv = ichuos.make_server(self.dir.name, port=0, guard=ichuos.Guard(lambda: self.now), apps=self.dir2 / "new", laptop=self.lap, receiver=self.rec)
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def tearDown(self):
        self.rec.stop()
        super().tearDown()

    def send(self, path, files, code, spoil=lambda h, b: (h, b)):
        import base64, gzip
        port = self.rec.server.server_address[1]
        c = http.client.HTTPConnection("127.0.0.1", port)
        c.request("GET", "/hello")
        t = json.loads(c.getresponse().read())["ticket"]
        body = gzip.compress(json.dumps({"files": {k: base64.b64encode(v).decode() for k, v in files.items()}}).encode())
        h, body = spoil({"X-Ticket": t, "X-Seal": receive.seal(code, t, path, body)}, body)
        c = http.client.HTTPConnection("127.0.0.1", port)
        c.request("POST", path, body, h)
        r = c.getresponse()
        return r.status, json.loads(r.read()), h, body

    APP = {"app.json": json.dumps({"name": "Dino", "about": "Feed.", "group": "Play", "colors": ["#3fd08a", "#0f9a63"]}).encode(), "index.html": b"<script src=/kit/ichu.js></script>", "icon.svg": b"<svg/>"}

    def test_child_can_change_sound_up_to_the_limit_but_not_wifi(self):
        self.setup_pin()
        self.assertEqual(self.post("/api/sound", {"pct": 100})[0], 200)
        self.assertEqual(self.lap.did[-1], ("sound", 60))
        self.assertEqual(self.post("/api/power", {"do": "sleep"})[0], 200)
        for p in ("wifi", "zone", "receive", "update"):
            self.assertEqual(self.post("/api/" + p, {"do": "list"})[0], 401, p)
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/wifi", {"do": "join", "name": "Home", "password": "secret12"})[0], 200)
        self.assertEqual(self.lap.did[-1], ("join", "Home", "secret12"))
        self.assertEqual(self.post("/api/wifi", {"do": "join", "name": "--help"})[0], 400)

    def test_receiving_needs_the_code(self):
        self.unlock()
        self.assertIsNone(self.rec.server)
        code = self.post("/api/receive", {"on": True})[1]["code"]
        self.assertEqual(len(code), 15)
        self.assertEqual(self.send("/app/dino", self.APP, "AAA-AAA-AAA-AAA")[0], 403)
        self.assertEqual(self.post("/api/newapps")[1]["apps"], [])
        s, r, h, b = self.send("/app/dino", self.APP, code)
        self.assertEqual((s, r["got"]), (200, "Dino"))
        self.assertEqual(self.post("/api/newapps")[1]["apps"][0]["id"], "dino")
        # The same message again, a changed one, and one sealed for another address are all refused.
        self.assertEqual(self.send("/app/dino", self.APP, code, lambda *_: (h, b))[0], 403)
        self.assertEqual(self.send("/app/dino", self.APP, code, lambda h, b: (h, b + b"x"))[0], 403)
        self.assertNotIn(code.encode(), self.call("GET", "/")[1])
        self.post("/api/receive", {"on": False})
        self.assertIsNone(self.rec.server)

    def test_parcels_cannot_write_elsewhere(self):
        self.unlock()
        code = self.post("/api/receive", {"on": True})[1]["code"]
        for bad in ("../x.js", "/etc/x.js", "a/../../x.js", "a\\b.js", ".hidden", "a//b.js", ""):
            self.assertEqual(self.send("/app/dino", self.APP | {bad: b"x"}, code)[0], 409, bad)
        self.assertEqual(self.send("/app/dino", {"app.json": b"{}"}, code)[0], 409)
        self.assertFalse((self.dir2 / "new" / "dino").exists())

    def test_only_a_stick_has_an_installer_and_only_the_parent_starts_it(self):
        go = {"do": "go", "drive": "nvme0n1", "mark": "abc"}
        for d in ({"do": "look"}, {"do": "state"}, go):
            self.assertEqual(self.post("/api/install", d)[0], 404)
        self.assertNotIn("installer", [x[0] for x in self.lap.did])
        self.lap.stick = True
        self.assertEqual(self.post("/api/install", {"do": "look"})[0], 200)
        self.assertEqual(self.post("/api/install", go)[0], 401)  # a new stick has no PIN yet, so it asks a sum first
        a = self.post("/api/install", {"do": "ask"})[1]
        self.assertEqual(self.post("/api/install", {"do": "sum", "is": a["a"] * a["b"] + 1})[0], 403)
        self.assertEqual(self.post("/api/install", go)[0], 401)
        self.post("/api/install", {"do": "ask"})
        a = self.post("/api/install", {"do": "ask"})[1]
        self.assertEqual(self.post("/api/install", {"do": "sum", "is": a["a"] * a["b"]})[0], 200)
        self.assertEqual(self.post("/api/install", go)[0], 200)
        self.assertEqual(self.lap.did[-1], ("installer", "go", "nvme0n1", "abc"))
        self.setup_pin()
        self.assertEqual(self.post("/api/install", go)[0], 401)
        self.assertEqual(self.post("/api/install", {"do": "state"})[0], 200)
        self.post("/api/unlock", {"pin": "2580"})
        self.assertEqual(self.post("/api/install", go)[0], 200)
        self.assertEqual(self.post("/api/install", {"do": "go", "drive": 1})[0], 400)
        self.assertEqual(self.post("/api/install", go, Origin="http://evil.example")[0], 403)

    def test_brightness_goes_through_the_login_service(self):
        did = []
        with tempfile.TemporaryDirectory() as t, unittest.mock.patch.object(device, "LIGHTS", pathlib.Path(t)):
            lap = device.Laptop(t)
            self.assertIsNone(lap.lit())  # no light, no slider
            for name, kind, most in (("a_raw", "raw", 400), ("z_acpi", "firmware", 200)):
                (pathlib.Path(t) / name).mkdir()
                for f, v in (("type", kind), ("max_brightness", most), ("brightness", most // 2)):
                    (pathlib.Path(t) / name / f).write_text(f"{v}\n")
            self.assertEqual(lap.lit(), 50)

            def run(*c, wait=15):
                did.append(c)
                return "3\n" if c[0] == "loginctl" else '{"type":"o","data":["/org/freedesktop/login1/session/_33"]}' if "GetSession" in c else ""
            with unittest.mock.patch.object(device, "run", run):
                self.assertTrue(lap.light(0))
            self.assertEqual(did[-1][3:6], ("/org/freedesktop/login1/session/_33", "org.freedesktop.login1.Session", "SetBrightness"))
            self.assertEqual(did[-1][-3:], ("backlight", "z_acpi", "10"))  # 5 of 100, never fully dark
            with unittest.mock.patch.object(device, "run", lambda *c, wait=15: None):
                for _ in range(3):
                    self.assertFalse(lap.light(80))
            self.assertIsNone(lap.lit())  # it does not work here, so the slider goes away

    @unittest.mock.patch.object(market.Market, "system", lambda self, build: None)  # and not what the real store has today
    def test_about(self):
        d = json.loads(self.call("GET", "/api/about")[1])
        self.assertEqual((d["memory"], d["os"], d["system"], d["new"]), (1, ichuos.OS, 3, None))

    def test_update_waits_for_the_parent(self):
        self.unlock()
        code = self.post("/api/receive", {"on": True})[1]["code"]
        new = {"app/ichuos.py": b"1", "app/web/index.html": b"2", "window/main.js": b"3", "version": b"4\n"}
        self.assertEqual(self.send("/update", {"version": b"4"}, code)[0], 409)
        self.assertEqual(self.send("/update", new, code)[0], 200)
        self.assertEqual(self.post("/api/receive")[1]["update"], 4)
        self.assertFalse((self.dir2 / "update" / "now").exists())
        self.rec.install()
        self.assertEqual((self.dir2 / "update" / "now" / "version").read_text().strip(), "4")
        self.assertIsNone(self.rec.waiting())


if __name__ == "__main__":
    unittest.main()
