# Willowbrook

A complete, cozy village game for a web browser. Build a little town, grow crops, help your neighbors, and work toward the Willowbrook festival.

## Play

**Double-click `Play-Willowbrook.cmd` on Windows, or open `index.html` in a modern browser.** Keep the files in this folder together. No installation, account, internet connection, or build step is needed.

For a local web preview with Node.js 18 or later:

```sh
node server.mjs
```

Then visit `http://127.0.0.1:4173`. The preview server binds only to this computer by default. To test on a phone on the same trusted network, set `WILLOWBROOK_HOST` to `0.0.0.0` before starting the server, and open the computer’s local network address on the phone. Your firewall may require permission for that connection. `PORT` can change the default port.

To publish, upload `index.html`, `style.css`, `engine.js`, `art.js`, `app.js`, and `favicon.svg` together to any static web host. No server account system or database is required by the game.

## Your first few minutes

1. Click or tap the golden wheat patch, then **Collect**. Crop patches replant themselves, with free seeds.
2. Choose **Build**, pick a building, and select a clear patch of grass. Start with another crop patch or a cottage.
3. Help villagers by delivering their requests on the village board. Requests pay coins and experience. You can replace a request for free.
4. Open your **Journal**, finish the chapter goals, and **claim each reward**. Level up to unlock new buildings and crops.
5. Keep expanding until you complete all five chapters and host the village festival. You can continue playing afterward.

## What’s included

- An original illustrated isometric village, with animated water, villagers, smoke, and harvest markers.
- A village hall and eight types of placeable buildings: crop patches, cottages, woodland mills, stone workshops, hen houses, gardens, markets, and a bakery.
- Wheat, carrots, berries, and pumpkins, plus timber, stone, eggs, and bread.
- Three building levels, free relocation, and removal with partial refunds.
- A balanced resource economy, rent, goods sales, repeatable neighbor requests, population capacity, and happiness bonuses.
- Five story chapters, ten village levels, unlocks, and a festival ending.
- Passing days, four seasons, and weather. A game day lasts 3 minutes at normal speed; seasons change every six days. Rain boosts crops.
- Touch, mouse, keyboard, drag-to-pan, pinch-to-zoom, and zoom buttons. The layout adapts to phones, tablets, and desktop screens.
- Optional soft sound effects, pause, two game speeds, keyboard shortcuts, and reduced-motion support.
- Automatic local saving, validated JSON backups, restore confirmation, and capped offline production.

## Saving and moving your village

Progress saves in your current browser on this device. **Settings → Export village** downloads a backup. **Settings → Import village** restores that backup after you confirm the replacement.

The file version, local web preview, and a hosted version each have separate browser storage. Export and import your village when switching between them or moving to another device. Clearing browser data can remove your save, so keep a backup. If your browser blocks local storage, the game still runs and tells you to export your progress.

Buildings continue producing while you are away for up to four hours, limited by their individual storage. Collect goods to resume a full building. The bakery only works when wheat is available; it consumes three wheat for each batch. Paused villages stay paused while you are away.

## Controls

| Action | Control |
| --- | --- |
| Inspect / build on a plot | Click or tap |
| Explore map | Drag |
| Zoom | Pinch, zoom buttons, or Ctrl/Cmd + mouse wheel |
| Fit map | Middle zoom button |
| Build menu | B |
| Storage and selling | I |
| Journal | J |
| Collect all ready goods | C |
| Pause / resume | Space |
| Close a menu / cancel placement | Esc |
| Explore map with keyboard | Tab to the map, then arrow keys and Enter |

## Project structure

- `index.html` — accessible page layout.
- `style.css` — responsive interface, animation, and reduced-motion rules.
- `engine.js` — game rules, economy, production, progression, and save validation. Also exports a CommonJS module for testing.
- `art.js` — original SVG illustration and icon system. No external art or fonts.
- `app.js` — interactions, rendering, sound, browser saving, and touch / keyboard controls.
- `server.mjs` — optional dependency-free local preview server.
- `Play-Willowbrook.cmd` — Windows launcher.

This is a standalone single-player game. It uses no third-party packages, trackers, remote services, paid assets, or network calls during play.
