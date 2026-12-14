# Working on IchuOs

IchuOs is a computer for young children: calm, safe, and honest towards their parents. This file is for everyone who changes it, people and AI
agents alike. `CLAUDE.md` points here.

## The parts

| Where | What | Start reading at |
|---|---|---|
| `app/ichuos.py` | The server. Python's standard library; keeps everything in one JSON file | `make_server` |
| `app/claude_apps.py`, `market.py` | Apps on this computer; the AppStore on the internet, its seal, updates | `Shelf`, `Market` |
| `app/moved.py` | Takes a child's progress along when IchuOs 6.0 becomes 6.1 | |
| `app/helper.py`, `hear.py`, `phone.py`, `receive.py`, `device.py` | AI drafts, listening to a child reading, the parent's phone, updates from the PC, the laptop itself | top of each file |
| `app/web/js/` | The screens. Plain scripts, no build step. Loaded in the order of `index.html`; later files wrap functions of earlier ones | `core.js`, `apps.js` |
| `app/web/kit/`, `app/starter/` | Copies from the AppStore repository. **Never edit them here**: change them there, then `node shell/bring.mjs` | |
| `shell/` | The window, and the rules for what a website may load | `shell/README.md` |
| `system/` | The bootable system and the pretend laptop | `system/Dockerfile` |
| `stick/` | The stick maker for Windows. `node stick/pack.mjs` packs it with everything in it. `write.mjs` is the only thing here that writes to a drive | `stick/main.cjs` |
| `docs/wiki/` | The guides, read right here on GitHub. `node docs/wiki.mjs` also sends them to the Wiki tab | |

Apps are in their own repository, https://github.com/IchuOs/AppStore. Clone it as `AppStore/` inside this folder; git ignores it here.

## Rules that are not up for discussion

1. **The child comes first.** Kind words, no losing, no countdowns, no tricks to keep them playing.
2. **Nothing private goes public.** No names, photos, progress, PINs, keys, addresses or family details in code, tests, pictures, issues or commits.
   The made-up child is called Mia and her PIN is 2580.
3. **Never touch a family's own data.** It is in the Docker volume `ichuos_data`, on port 4780. Test on another port with a throwaway folder.
4. **The boxes stay shut.** Apps get no internet and no view of anything else. Websites not on the parent's list never open. The camera and microphone
   are off until a parent switches them on. The server listens on this computer only, apart from the two doors a parent opens on purpose.
5. **What a child sees from AI, a parent has read first.** The child's name is never sent.
6. **No fake controls.** Every button does what it says, and every number comes from what really happened.
7. **Nothing writes to a real computer's disk** without a person saying so, for that computer, at that moment.

## How it should feel

Dark glass, soft shadows, Lexend, real drawings in SVG and no emoji. Everything lines up: boxes of one size, even gaps, no half-empty panels.
Things to tap are 60 pixels or more. Settings sit behind a gear, not on the main screen. Write short, plain words, as you would say them.
Use American English. Look at your work as a picture, at 1366x768 and 768x1366, before you call it done.

## Checking

```
python -m unittest discover -s app -p "test_*.py"     the server, the AppStore and the laptop (needs: pip install anthropic==2.20.0, Node.js, AppStore/)
node --test app/test_rules.mjs                        play time
node shell/contract/test.mjs                          the window: what may open and what may not
node --test stick/test.mjs                            the stick maker, without a stick
node shell/try-app.mjs <app> [steps]                  play an app in the real window, with throwaway data and pictures
```

A check that you did not run did not pass. Say what you tested, and what nobody has tried yet.

## Changing things

- **An app:** in `AppStore/`. Use the `new-app` skill. A published version never changes, so always bump it.
- **The server or screens:** raise `OS` in `app/claude_apps.py` when apps get something new to use, and `system/version` for every build that goes to laptops.
- **What is saved:** old files must keep working. Write a step like `moved.py`, with a backup and a test that runs it twice.
- **The wiki:** change `docs/wiki/`, never the website, or the next sync overwrites it.
- **Commits:** small, in plain words. Use a GitHub no-reply address. Run the checks first.

## Helpers for Claude Code

`.claude/skills/new-app` makes an app from an idea. In `.claude/agents` are `app-tester` (plays an app like a child and looks for what breaks),
`safety-reviewer` (looks for ways out of the box) and `laptop-tester` (starts the system in a pretend laptop).
`.agents/skills` holds the same skill for other tools.
