"""Questions, stories, the AI key, the phone and the listener. The paid AI service is replaced by a stand-in."""
import hashlib, hmac, http.client, json, pathlib, tempfile, threading, time, types, unittest
import hear, helper, ichuos, phone
from test_ichuos import Case as Base

try:
    import anthropic
except ImportError:
    anthropic = None


class Fake:
    """Answers like the real service and remembers what it was sent."""

    def __init__(self):
        self.sent, self.reply, self.stop = [], {"answer": "Light <b>bounces</b>.", "try_it": "", "picture": "sun", "ask_grown_up": False, "note_for_parent": "Scattering."}, "end_turn"
        self.models = types.SimpleNamespace(retrieve=lambda m: self.sent.append(m))
        self.beta = types.SimpleNamespace(messages=types.SimpleNamespace(create=self.create))

    def create(self, **k):
        self.sent.append(k)
        return types.SimpleNamespace(stop_reason=self.stop, usage=types.SimpleNamespace(input_tokens=1000, output_tokens=1000), content=[types.SimpleNamespace(type="text", text=json.dumps(self.reply))])


KEY = "sk-ant-" + "a" * 40


class NewCase(Base):
    for name in [n for n in dir(Base) if n.startswith("test_")]:
        locals()[name] = None  # only the tests written here

    def setUp(self):
        self.now, self.dir, self.fake = 1000.0, tempfile.TemporaryDirectory(), Fake()
        self.phone = phone.Phone(None, port=0, host="127.0.0.1")
        self.srv = ichuos.make_server(self.dir.name, port=0, guard=ichuos.Guard(lambda: self.now), phone=self.phone, client=lambda key: self.fake)
        self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.cookie = ""
        self.setup_pin()

    def tearDown(self):
        self.phone.close()
        super().tearDown()

    def unlock(self):
        self.assertEqual(self.post("/api/unlock", {"pin": "2580"})[0], 200)

    def drafts(self):
        for _ in range(100):
            d = self.post("/api/helper", {"do": "status"})[1]["drafts"]
            if all(x["state"] not in ("writing",) for x in d):
                return d
            time.sleep(0.02)

    def page(self):
        raw = self.call("GET", "/")[1].decode()
        return json.loads(raw.split('id="state">')[1].split("</script>")[0])

    def test_question_waits_for_the_parent(self):
        self.assertEqual(self.post("/api/ask", {"kind": "why", "q": "Why is the sky blue?"})[0], 200)
        self.assertEqual(self.post("/api/helper", {"do": "status"})[0], 401)
        self.assertEqual((self.page()["library"], self.page()["drafts"]), ([], 1))
        self.unlock()
        d = self.drafts()[0]
        self.assertEqual(d["state"], "new")  # no key, so nothing was sent anywhere
        self.assertEqual(self.fake.sent, [])
        self.assertEqual(self.post("/api/helper", {"do": "approve", "id": d["id"], "out": {"answer": " "}})[0], 409)
        self.assertEqual(self.post("/api/helper", {"do": "approve", "id": d["id"], "out": {"answer": "Because of <i>light</i>.", "picture": "nope"}})[0], 200)
        got = self.page()["library"][0]
        self.assertEqual((got["q"], got["picture"]), ("Why is the sky blue?", "star"))
        self.assertNotIn("<", got["answer"])

    def test_child_cannot_approve_or_flood(self):
        for i in range(8):
            self.assertEqual(self.post("/api/ask", {"kind": "why", "q": f"Why number {i}?"})[0], 200)
        self.assertEqual(self.post("/api/ask", {"kind": "why", "q": "One more?"})[0], 409)
        for bad in ({"kind": "why", "q": "a"}, {"kind": "story", "hero": "dragon", "place": "sea", "trouble": "lost"}, {"kind": "x"}):
            self.assertEqual(self.post("/api/ask", bad)[0], 409)
        self.assertEqual(self.post("/api/helper", {"do": "approve", "id": "x", "out": {"answer": "hi"}})[0], 401)

    @unittest.skipUnless(anthropic, "the AI library is not here")
    def test_ai_draft(self):
        self.unlock()
        self.assertEqual(self.post("/api/helper", {"do": "key", "key": "hello"})[0], 409)
        s, r = self.post("/api/helper", {"do": "key", "key": KEY})
        self.assertEqual((s, r["on"], r["end"]), (200, True, "aaaa"))
        self.assertNotIn(KEY, json.dumps(r) + json.dumps(self.page()))
        self.post("/api/ask", {"kind": "why", "q": "Why is mia tall?"})
        d = self.drafts()[0]
        self.assertEqual((d["state"], d["out"]["answer"]), ("ready", "Light b bounces /b ."))
        self.assertEqual(self.page()["library"], [])
        ask = self.fake.sent[-1]
        self.assertNotIn("mia", json.dumps(ask).lower().replace("miam", ""))
        self.assertEqual((ask["model"], ask["output_config"]["effort"]), ("claude-opus-5-5", "low"))
        self.assertAlmostEqual(self.srv.helper.data["spent"], 0.024)

    @unittest.skipUnless(anthropic, "the AI library is not here")
    def test_ai_limit_refusal_and_nonsense(self):
        self.unlock()
        self.post("/api/helper", {"do": "key", "key": KEY})
        self.fake.stop = "refusal"
        self.post("/api/ask", {"kind": "why", "q": "Something odd?"})
        self.assertEqual(self.drafts()[0]["state"], "failed")
        self.fake.stop, self.fake.reply = "end_turn", {"wrong": 1}
        ident = self.drafts()[0]["id"]
        self.post("/api/helper", {"do": "write", "id": ident})
        time.sleep(0.1)
        self.assertIn("wrong", self.drafts()[0]["why"])
        self.srv.helper.data["spent"] = 4.95
        n = len(self.fake.sent)
        self.assertEqual(self.post("/api/helper", {"do": "letter", "facts": {}})[0], 409)
        self.assertEqual(len(self.fake.sent), n)
        self.srv.helper.data["month"] = "2020-01"
        self.assertEqual(self.post("/api/helper", {"do": "status"})[1]["spent"], 0)

    def test_story_keeps_the_stand_in_name(self):
        h = self.srv.helper
        p = h.prompt({"kind": "story", "hero": "me", "place": "sea", "trouble": "lost"})
        self.assertIn("NAME", p)
        self.assertNotIn("Mia", p)
        o = helper.Helper.clean("story", {"title": "T", "pages": [{"text": "NAME swam.", "picture": "x"}], "note_for_parent": ""})
        self.assertEqual(o["pages"][0], {"text": "NAME swam.", "picture": "star"})

    def test_camera_and_microphone_are_shut_until_switched_on(self):
        self.assertEqual(json.loads(self.call("GET", "/api/media")[1]), {"camera": False, "microphone": False})
        self.call("GET", "/")
        self.assertIn("camera=(), microphone=()", self.headers["Permissions-Policy"])
        self.assertEqual(self.post("/api/hear", {"start": "hi"})[0], 403)
        self.unlock()
        self.post("/api/parent", {"mic": 1})
        self.assertEqual(json.loads(self.call("GET", "/api/media")[1]), {"camera": False, "microphone": True})
        self.call("GET", "/")
        self.assertIn("camera=(), microphone=(self)", self.headers["Permissions-Policy"])

    # The phone

    def far(self, method, path, body=None, **h):
        c = http.client.HTTPConnection("127.0.0.1", self.phone.server.server_address[1])
        c.request(method, path, body, {k.replace("_", "-"): v for k, v in h.items()})
        r = c.getresponse()
        raw = r.read()
        c.close()
        return r.status, raw

    def send(self, d, key=None, ticket=None):
        t = ticket or json.loads(self.far("GET", "/ticket")[1])["ticket"]
        body = json.dumps(d)
        s, raw = self.far("POST", "/do", body, X_Ticket=t, X_Seal=hmac.new((key or self.phone.key).encode(), f"{t}\n{body}".encode(), hashlib.sha256).hexdigest())
        return s, json.loads(raw), t

    def test_phone(self):
        self.assertEqual(self.post("/api/phone", {"do": "open"})[0], 401)
        self.assertIsNone(self.phone.server)
        self.unlock()
        self.assertTrue(self.post("/api/phone", {"do": "open"})[1]["on"])
        self.assertIn(b"IchuOs", self.far("GET", "/")[1])
        for p in ("/api/kid", "/../ichuos.py", "/ichuos.json"):
            self.assertEqual(self.far("GET", p)[0], 404)
        self.assertEqual(self.send({"do": "more"}, key="0" * 32)[0], 403)
        self.assertFalse(self.send({"do": "look"})[1]["here"])
        self.post("/api/beat", {"left": 12, "day": "2026-12-13", "app": "Math"})
        s, r, t = self.send({"do": "more"})
        self.assertEqual((s, r["left"], r["here"]), (200, 12, True))
        self.assertEqual(self.srv.store.data["parent"]["today"], {"day": "2026-12-13", "extra": 10})
        self.assertEqual(self.send({"do": "more"}, ticket=t)[0], 403)  # each seal works once
        self.send({"do": "pause"})
        self.assertEqual(self.post("/api/beat", {"left": 22, "day": "2026-12-13"})[1]["today"], {"day": "2026-12-13", "extra": 10, "paused": True})
        self.send({"do": "say", "text": " Dinner!\n " + "x" * 200})
        note = self.post("/api/beat", {"left": 1, "day": "2026-12-13"})[1]["note"]
        self.assertTrue(note["text"].startswith("Dinner! x") and len(note["text"]) == 80)
        self.assertIsNone(self.post("/api/beat", {"left": 1, "day": "2026-12-13", "seen": note["id"]})[1]["note"])
        self.assertTrue(self.send({"do": "look"})[1]["note"]["seen"])
        old = self.phone.key
        self.post("/api/phone", {"do": "new"})
        self.assertEqual(self.send({"do": "look"}, key=old)[0], 403)
        self.post("/api/phone", {"do": "close"})
        self.assertIsNone(self.phone.server)

    def test_phone_wrong_seals_must_wait(self):
        self.unlock()
        self.post("/api/phone", {"do": "open"})
        for _ in range(10):
            self.send({"do": "more"}, key="1" * 32)
        self.assertEqual(self.send({"do": "look"})[0], 429)

    def test_reading_along(self):
        s = "the cat sat on the mat".split()
        self.assertEqual(hear.reach(s, []), 0)
        self.assertEqual(hear.reach(s, ["the", "cat"]), 2)
        self.assertEqual(hear.reach(s, ["the", "the", "cat", "sat"]), 3)
        self.assertEqual(hear.reach(s, ["the", "sat"]), 3)  # one word missed by the listener
        self.assertEqual(hear.reach(s, ["mat"]), 0)
        self.assertEqual(hear.plain("Don’t!"), "don't")


del Base

if __name__ == "__main__":
    unittest.main()
