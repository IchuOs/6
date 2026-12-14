"""Math, Clock and eleven more were part of IchuOs 6.0. In 6.1 they are apps from the AppStore; this takes what the child did along."""
import json

NEW = {"math": "math", "clock": "clock", "calendar": "calendar", "spelling": "spelling", "dots": "dot-to-dot", "coloring": "coloring", "piano": "piano", "memory": "memory",
       "pop": "balloon-pop", "doodle": "doodle", "maze": "robo-maze", "babies": "baby-animals", "twos": "times-two"}
ALWAYS = ("math", "clock", "calendar", "spelling", "dots", "coloring")  # these never had to be fetched


def name(old):
    return "c-" + NEW[old] if old in NEW else old


def skill(key):
    """'math|Adding up to 10' and the like."""
    app, bar, rest = key.partition("|")
    return name(app) + bar + rest


def move_progress(store):
    d = store.data
    if d.get("moved"):
        return
    kid, parent = d["kid"], d["parent"]
    if kid or parent:
        with open(store.path.parent / "before-6.1.json", "w", encoding="utf8") as f:
            json.dump(d, f, ensure_ascii=False)
    for what in ("days", "ans"):
        for day, apps in kid.get(what, {}).items():
            kid[what][day] = {name(a): v for a, v in apps.items()}
    if "miss" in kid:
        kid["miss"] = {name(a): v for a, v in kid["miss"].items()}
    if "run" in kid:
        kid["run"] = {skill(k): v for k, v in kid["run"].items()}
    for x in kid.get("due", []):
        x["a"] = name(x["a"])
    for what in ("asks", "last"):
        if what in kid:
            kid[what] = [name(a) for a in kid[what]]
    if kid:
        kid["got"] = list(dict.fromkeys([*(name(a) for a in ALWAYS), *(name(a) for a in kid.get("got", ["babies"]))]))
    saved = {}
    for app, level in kid.pop("lvl", {}).items():
        if app in NEW:
            saved[NEW[app]] = dict(level)
    if "clk" in kid or "look" in kid:
        saved.setdefault("clock", {}).update({"clk": kid.pop("clk", "learn"), "look": kid.pop("look", {})})
    if kid.get("dot"):
        saved["dot-to-dot"] = {"dot": kid["dot"]}
    if kid.get("paint") or kid.get("page"):
        saved["coloring"] = {"page": kid.get("page", 0), "paint": kid.get("paint", {})}
    for gone in ("dot", "paint", "page", "made"):
        kid.pop(gone, None)
    if saved:
        kid["saved"] = saved | kid.get("saved", {})
    if "hide" in parent:
        parent["hide"] = [name(a) for a in parent["hide"]]
    for what in ("cap", "lvl"):
        if what in parent:
            parent[what] = {name(a): v for a, v in parent[what].items()}
    if parent.get("focus"):
        parent["focus"] = skill(parent["focus"])
    d["moved"] = "6.1"
    store.save()
