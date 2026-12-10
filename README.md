# Parcel Panic

Parcel Panic is an endless warehouse arcade game. Match houses, storefronts, and planes to their delivery lanes before each parcel reaches the sort line. Keep your streak to build a multiplier. Wrong lanes and missed parcels each cost one of your three lives.

## Play locally

Install a supported Node.js version (20.19+ in the 20.x line or 22.12+) with npm, then run:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. See [INSTALLATION.md](INSTALLATION.md) for OS-specific launchers, build commands, and troubleshooting.

| Action | Desktop | Touch |
| --- | --- | --- |
| Residential | A or Left Arrow | Green house |
| Commercial | S or Down Arrow | Blue storefront |
| Airport | D or Right Arrow | Orange plane |
| Pause or resume | Escape | Pause or Resume |
| Start or restart | Enter | Play now or Play again |
| Toggle sound | M | Speaker button |

A normal parcel earns 100 points. Express parcels earn 250 points while their visible timer is running and 100 afterward. Fragile parcels earn 160 points. The delivery that reaches a streak of 5, 10, 20, or 30 earns the new 2×, 3×, 4×, or 5× multiplier. Mystery parcels reveal their destination halfway down the belt. Heavy parcels move more slowly.

## Project map

- `index.html` defines the game interface and responsive shell.
- `src/config.js` holds scoring, difficulty, destination colors, and graphics defaults.
- `src/game/` contains simulation, canvas drawing, scoring, and effects.
- `src/managers/` handles controls, settings, sound, the interface, and saved records.
- `src/platform/` isolates CrazyGames SDK support and ad callbacks.
- `public/assets/images/` contains original SVGs. Canvas draws the game board and boxes.
- `tests/` contains Node tests. `dist/` is the deployable Vite build.

The three delivery colors are paired with distinct symbols. Settings offer reduced motion, a shake toggle, graphics presets, and independent music and effects volume. The soundtrack and effects are generated with Web Audio. There are no audio downloads.

## Production and CrazyGames

Run `npm run build`, then `npm run preview` to inspect the build over HTTP. For a standalone deployment, publish the contents of `dist/` to static hosting or use `Parcel-Panic-Web.zip`. The production ZIP places `index.html` at its root.

For a CrazyGames package, add the official HTML5 v3 script to the document head before the game entry point:

```html
<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
```

Rebuild and check the package in the developer portal preview. The adapter initializes the SDK when present and reports game loading, play starts, breaks, and high scores. The standalone build runs with no platform dependency. Ads default to off. For a Full Launch with ad support, set `VITE_CRAZYGAMES_ADS=true` in `.env.local` before rebuilding and test ad success, failure, and cancellation in the developer portal. The game requests an optional rewarded ad for one extra life per run or a midgame ad on restarting a completed round after 45 seconds of play. Keep ads off for Basic Launch. Check the current Full Launch requirements for direct entry into gameplay, and for account-linked data if applicable, before submission.

- [CrazyGames HTML5 v3 setup](https://docs.crazygames.com/sdk/intro/)
- [CrazyGames launch requirements](https://docs.crazygames.com/requirements/intro/)
- [CrazyGames ad requirements](https://docs.crazygames.com/requirements/ads/)

## Compatibility and license

Use an up-to-date Chrome, Edge, Firefox, or Safari browser on desktop or mobile. Fullscreen availability depends on the browser, OS, and embedding page. Local records and settings persist when the browser permits LocalStorage. Source, illustrations, and synthesized audio definitions are distributed under the [MIT License](LICENSE).
