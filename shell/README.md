# The IchuOs window

IchuOs itself (`app/`) is a web page plus a small server. This folder is the window around it: it shows IchuOs full
screen, and shows real websites inside the Browser app. The window is replaceable. IchuOs does not know which engine it is in.

    engine.json            which engine to use
    start.mjs              picks that engine, installs it if needed, opens the window
    contract/cases.json    addresses that must open and must not (any language can read this)
    contract/test.mjs      the test every engine must pass, with a real window and fake websites
    engines/electron/      the engine in use

## The contract (version 2)

The engine gives the IchuOs page, and only that page, one object:

    window.ichuWindow = { engine: "electron", contract: 2, send(command, data), on(listener) }

`listener(event, data)` gets the events. A website never sees this object.

| Command | Data | What the engine does |
|---|---|---|
| `site.open` | `{ url, box }` | Shows the website in `box`. If it is already on that page, shows it again without reloading. |
| `site.box` | `{ box }` | Moves or resizes the website. |
| `site.show` | `{ on }` | Hides it and mutes it, or brings it back. The page stays loaded. |
| `site.back`, `site.forward` | | Moves in the website's own history. |
| `site.type` | `{ text }` | Types into the website's text box, as from a keyboard. |
| `site.key` | `{ key }` | `back` or `enter`, in the same place. |
| `site.close` | | Ends the website completely. Nothing of it keeps running. |

`box` is `{ x, y, width, height }` in the IchuOs page's own pixels.

| Event | Data | When |
|---|---|---|
| `site.page` | `{ host, url, title, back, forward }` | The website moved to a page, or its title changed. `back` and `forward` say if it can. |
| `site.loading` | `{ on }` | It started or finished loading. |
| `site.typing` | `{ on, touch }` | The child went into a text box (`on`), by finger or not (`touch`), or left it. Also for pages inside pages. |
| `site.blocked` | `{ host }` | A whole-page move to a site that is not allowed was stopped. |
| `site.failed` | `{ url }` | The page could not load, for example with no internet. |

## What every engine must do

1. Read the allowed sites from `GET {IchuOs}/api/sites` (`{"sites": ["pbskids.org"]}`) at every `site.open`. If that fails, allow nothing.
2. Follow `contract/cases.json`. A site covers itself and its subdomains. Pages **and pages inside pages (iframes)** must be
   on the list. Pictures, scripts and video may come from elsewhere, or most sites would break, but never from this computer or the home network,
   and never from YouTube unless it is on the list: then sites such as Code.org use their own video player instead of an empty space.
3. Check every way a page can move: typed, link, script, form, redirect, refresh, new window. An allowed new window opens in the same place.
4. For websites: no downloads, file pickers, camera, microphone, location, notifications, or opening other programs.
5. Keep websites' data apart from IchuOs's own.
6. The IchuOs page may load only from the IchuOs server. It may use the camera or the microphone only while `GET {IchuOs}/api/media`
   says so (`{"camera": false, "microphone": false}`), and never an app's box inside it. Ask at every use. If that fails, allow nothing.
7. Keep the IchuOs page running at full speed while a website is on top, because it counts play time.
8. Reload the IchuOs page when the network changing cut off one of its files, so nothing is missing from it.
9. Open only one window. Starting it again brings it to the front and reloads IchuOs, so a new build shows.
10. Read these settings from the environment: `ICHUOS_URL` (default `http://localhost:4780`, this computer only), `ICHUOS_KIOSK=1`
   (the laptop: fills the screen and the child cannot leave), `ICHUOS_WINDOW=1366x768` (a window of exactly this size, for testing), `ICHUOS_TEST=1` (names ending in `.localhost` count
   as ordinary websites, for the test).
11. Without `ICHUOS_KIOSK`, open in an ordinary window that can be moved, resized and closed. F11 fills the screen and goes back.

## Adding an engine, for example Tauri

1. Make `engines/tauri/` with a `launch.mjs` that exports `prepare()` (install or build if needed) and `command()` (returns `{ file, args }`).
2. Build the window to the contract above.
3. Run `node contract/test.mjs tauri` until everything passes.
4. Put `tauri` in `engine.json`. Nothing in `app/` changes.
