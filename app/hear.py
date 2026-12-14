"""Follows a child reading one sentence aloud. Runs on this computer only: no sound is sent anywhere and none is kept.

It does not judge. It knows the sentence, listens for its words in order, and says how far the reader has come.
"""
import base64, re, threading, time

RATE = 16000


# Words the reader may say that are not in the sentence, so that they are not mistaken for it. Long ones, so that they are rarely mistaken for a real word.
OTHER = "mommy daddy please water hungry tired because tomorrow something finished computer wanna gonna yesterday really okay".split()


def plain(word):
    return re.sub(r"[^a-z']", "", word.lower().replace("’", "'")).strip("'")


def grammar(said):
    """The sentence in order. It may stop anywhere, say a word again, leave one out, or talk about something else in between."""
    other = " | ".join(w for w in OTHER if w not in said)
    tail = ""
    for i in range(len(said) - 1, -1, -1):
        tail = f"( {said[i]} <o>* [ {tail} ] )" if tail else f"{said[i]} <o>*"
    return f"#JSGF V1.0; grammar s; <o> = {other}; public <s> = <o>* [ {tail} ];"


def reach(sentence, heard):
    """How many words of the sentence are read, when these words were heard in this order.
    One missed word is let go, because the listening is not perfect; two in a row are not."""
    at = 0
    for w in heard:
        for skip in (0, 1):
            if at + skip < len(sentence) and sentence[at + skip] == w:
                at += skip + 1
                break
    return at


class Ear:
    """One reader at a time."""

    def __init__(self):
        self.lock, self.now, self.decoder = threading.Lock(), None, None

    def ready(self):
        try:
            import pocketsphinx  # noqa: F401
            return True
        except ImportError:
            return False

    def start(self, sentence):
        from pocketsphinx import Decoder
        words = [w for w in (plain(x) for x in str(sentence)[:400].split()) if w][:40]
        with self.lock:
            if not self.decoder:
                self.decoder = Decoder(samprate=RATE, lm=None, loglevel="FATAL")
            else:
                self.stop_now()
            known = [w for w in words if self.decoder.lookup_word(w)]
            self.now = {"words": words, "known": set(known), "done": [], "at": 0, "t": time.monotonic()}
            if known:
                self.decoder.add_jsgf_string("s", grammar(known))
                self.decoder.activate_search("s")
                self.decoder.start_utt()
        return {"words": len(words)}

    def stop_now(self):
        if self.now and self.now["known"]:
            self.decoder.end_utt()
        self.now = None

    def stop(self):
        with self.lock:
            self.stop_now()

    def hear(self, sound):
        """sound: base64 of 16-bit samples, 16,000 a second. Returns how many words are read so far."""
        raw = base64.b64decode(sound, validate=True)
        with self.lock:
            n = self.now
            if not n or not raw or len(raw) % 2:
                return {"at": 0}
            if n["known"]:
                self.decoder.process_raw(raw, no_search=False, full_utt=False)
                heard = [s.word.split("(")[0] for s in (self.decoder.seg() or []) if not s.word.startswith(("<", "["))]
            else:
                heard = []
            n["at"] = max(n["at"], reach(n["words"], heard))
            # Words the listener does not know cannot be heard, so they are passed over once the reader gets to them.
            while n["at"] < len(n["words"]) and n["words"][n["at"]] not in n["known"]:
                n["at"] += 1
            return {"at": n["at"]}
