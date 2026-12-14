---
name: new-app
description: Make a new app for IchuOs, the child's computer, or change one. Use when the parent asks for an app, game or activity for their child, says /new-app, or wants an existing app in apps/ changed.
---

# Make an app for IchuOs

The player is a child of 5 to 8 on an 11" touchscreen laptop. The person asking is their parent. Read `AppStore/MAKING-APPS.md` first: it is the whole contract.

## Steps

1. **Understand the idea.** If it is clear enough to picture the first screen, start. Otherwise ask one short question. Fill the gaps yourself and say what you chose.
2. **Start it:** in `AppStore/`, `node tools/store.mjs new <id> "<Name>"`. It copies `template/` to `apps/<id>` as a draft. Build there and touch nothing else.
3. **Check it:** `node AppStore/tools/store.mjs check`.
4. **Try it for real:** `node shell/try-app.mjs <short-name> [--size 768x1366] [steps]` plays it in the real IchuOs window with throwaway data. Run it without a name to see the steps. Take pictures (`shot:`) and look at them; tap a wrong answer, then the right one; play enough rounds to change level; check that "recorded" is what really happened. Do it at 1366x768 and 768x1366. It must end with "no errors". Claude's built-in browser cannot show these apps, because they run in a locked box. Never use port 4780 or the family's own data.
5. **Publish it** only when step 4 is clean: take `"draft": true` out of `app.json`, write what is new in `CHANGES.md`, then in `AppStore/` run `node tools/store.mjs publish`, commit and push. The repository (github.com/IchuOs/AppStore) is **public**: nothing about the child or the family may be in it, and commits use the GitHub no-reply address that is set there. If the parent did not ask for the app to be published, ask first.
6. **Tell the parent** in plain words what the app does and what it teaches, and that it is in the **AppStore** with a Get button. GitHub can take five minutes to show it; **Parents, Apps, Look for new apps** looks right away.

## What makes a good app here

- **One idea.** One thing to do, and it is obvious from the first second without reading.
- **Say it aloud.** Every question goes through `ichu.say`.
- **Made for fingers.** Things to tap are at least 60 pixels. Dragging is generous. Nothing needs a mouse, a keyboard or hovering, and nothing asks the child to type.
- **Kind.** A wrong answer shakes and lets them try again. No lives, no losing, no countdowns, no "wrong!".
- **It grows.** Start easy. Get harder after about 8 of 10 right first try, easier after three misses in a row. Keep the level with `ichu.save`.
- **Right, always.** Every question has exactly one right answer among the choices. Wrong choices are mistakes a child would really make. Check the rules of the subject, and test the question maker with a few thousand tries.
- **Lovely.** Draw real pictures in SVG: flat shapes, soft shading on one side, the kit's colors, like the ones in `/kit/pictures`. No emoji, no plain boxes. Something should happen when they get it right.
- **Honest records.** Call `ichu.answer` once per question and only for things the app really checks. Skills are named the way a parent would say them, such as "Adding up to 10".
- **Safe.** No adverts, brands, shops, scary things, or asking for personal details.

## Changing an app

Change its folder in `AppStore/apps`, do steps 3 and 4, then `node tools/store.mjs bump <id> fix|feature|big "What changed"` and publish as in step 5. Children who have the app get the new version by themselves. Keep reading old `saved` data. A published version can never be changed, so always bump.
