# Quit Confirm

A tiny Obsidian plugin that asks for confirmation before **Cmd+Q** quits
Obsidian on macOS — like Chrome's "hold to quit". Useful when you run
long-lived processes inside Obsidian (e.g. a terminal session) and an
accidental Cmd+Q would lose your work.

## What it does

- On macOS, intercepts **Cmd+Q** and shows a native confirmation dialog.
- Confirm to quit; cancel (or Esc) to stay.
- Desktop, macOS only. On other platforms it does nothing (the equivalent
  close gesture, Alt+F4, cannot be intercepted by a plugin).

## How it works

Rather than trying to veto Electron's quit (which Obsidian's main process
force-allows and a plugin cannot override), the plugin **owns the Cmd+Q
shortcut** via Obsidian's command/hotkey system. A command registered with a
default Cmd+Q hotkey opens the modal, and on confirm it calls Electron's
`app.quit()` — running Obsidian's normal shutdown. All Electron access is
isolated in `src/electron-bridge.ts`; if Electron is unreachable the plugin
does nothing and never blocks quitting.

If Cmd+Q does not trigger the dialog, bind it manually in
**Settings → Hotkeys → "Quit Obsidian (with confirmation)"**.

## Development

```bash
npm install
npm run dev     # watch build
npm run build   # production build + type-check
npm test        # unit tests
```

## Manual install

Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/quit-confirm/` and enable the plugin.

## License

MIT
