# For developers

Read [AGENTS.md](https://github.com/IchuOs/6/blob/main/AGENTS.md) first. It has the rules, the parts and the checks.

```mermaid
flowchart LR
  subgraph Computer
    W[Window<br>Electron] --> S[IchuOs server<br>Python]
    W --> B[Boxes<br>one per app]
    S --> D[(One file<br>child, parent)]
    S --> A[Apps on this computer]
  end
  G[(AppStore<br>on GitHub)] -- sealed list, apps --> S
  P[Parent's phone] -. door 4791 .-> S
  C[Parent's PC] -. door 4790 .-> S
```

- **The server** (`app/`) uses Python's standard library. It serves the screens, checks the PIN, keeps one JSON file and talks to the AppStore.
- **The screens** (`app/web/`) are plain JavaScript without a build step.
- **The window** (`shell/`) follows a written contract, so another engine can replace Electron. `node shell/contract/test.mjs` checks it.
- **The laptop** (`system/`) is Debian with a read-only system, built in Docker as one disk image.
- **The AppStore** is [its own repository](https://github.com/IchuOs/AppStore).

- **The stick maker** (`stick/`) shows the pages; `write.mjs` does the writing. `node stick/pack.mjs` packs it with the system into one download for Windows that needs no Docker and no Node.js. It goes on the [releases page](https://github.com/IchuOs/6/releases).

## Work on it

```
git clone https://github.com/IchuOs/6.git IchuOs
cd IchuOs
git clone https://github.com/IchuOs/AppStore.git AppStore
python app/ichuos.py --port 4781 --data app/data/dev
```

Then open http://localhost:4781. Never test on port 4780: that is the family's.

[Home](Home.md) · [Guide for parents](Guide-for-parents.md) · [Help](Help.md)
