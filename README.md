# Night Train · Personal website

This is the English-only C14 homepage. It is a single page with About, Research and CV sections. The animated portrait is an optional greeting. Visitors can read the full profile and follow every navigation link without interacting with it.

**Open [index.html](index.html) directly in a modern browser.** It contains the artwork, piano loops, beat maps, font, styles and scripts. It works offline, including when copied to another folder on its own. The two credit links in the footer open external websites.

**Before publishing**, review the biography, research descriptions and CV placeholder in [src/index.html](src/index.html). No résumé PDF is included. The portrait reads Jin Song’s name from `.bio h1`. Its second line is separate copy in [greeting.js](src/scripts/greeting.js).

## Edit and preview

Use Node.js with npm for development. The project was tested with Node.js 24.18.0 and uses only built-in modules. No package installation, API keys or network access are required.

1. Open a terminal in the project root and run `npm start`.
2. Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Edit files under `src/` or `assets/`, save and refresh the browser. The preview server renders from source on every request. Press Ctrl+C to stop it.
3. Run the following commands from the project root to refresh and check the portable copy.

```sh
npm run build
npm test
```

The build overwrites the root `index.html` (about 22.4 MiB). Keep edits in the source files. Opening `src/index.html` directly will show an unstyled template. The preview server leaves the portable file unchanged until you build it.

On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks the npm script. The equivalent commands are `node tools/preview.mjs`, `node tools/build.mjs` and `node --test tests/site.test.mjs`. To change the preview port in PowerShell, set `$env:PORT = 4174` before starting the server.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [src/index.html](src/index.html) | Page title, navigation, player, scene controls, profile, research, CV and credits |
| [src/styles/layout.css](src/styles/layout.css) | Colors, type, responsive layout, scrolling scenery, weather states and controls |
| [src/styles/greeting.css](src/styles/greeting.css) | Portrait hit area, keyboard focus and captions |
| [src/scripts/portrait.js](src/scripts/portrait.js) | SVG layers for the passenger, eyes, hand, earbud and cord |
| [src/scripts/carriage.js](src/scripts/carriage.js) | Train, windows, city, river, bridge and grain |
| [src/scripts/music.js](src/scripts/music.js) | Web Audio playback, autoplay fallback, track selection and beat lookup |
| [src/scripts/weather.js](src/scripts/weather.js) | Random weather, palettes, clouds, rain and snow |
| [src/scripts/greeting.js](src/scripts/greeting.js) | English dialogue, timing, dismissal, gaze and nod |
| [src/scripts/motion.js](src/scripts/motion.js) | Local clock, sky, animation loop, earphone gesture and startup |
| [tools/render.mjs](tools/render.mjs) | Script order, asset paths and inlining for both preview and build |
| [tests/site.test.mjs](tests/site.test.mjs) | Build freshness, script syntax, embedded assets, language, navigation and audio timing |

The six browser scripts share one classic script scope in the order listed above. Keep the `<!-- STYLES -->` and `<!-- SCRIPTS -->` insertion points in the template. The portrait overlay and weather canvas follow the same 1440 × 370 SVG crop. Check both if changing the scene dimensions.

## Interaction checks

- **Greeting.** Click or tap the portrait, or focus it with Tab and press Enter or Space. Every exchange starts with “Hey, I’m Jin Song.” Activate the portrait again within 4.8 seconds to see Jin’s research introduction on the first exchange of the visit, or a remark about the current weather and time on later exchanges. When the greeting starts fading, the next click starts a fresh greeting. Escape, moving focus away, clicking elsewhere or hiding the tab also ends the current exchange.
- **Weather.** Each page load randomly selects Rain, Snow, Overcast or Clear. The controls allow manual changes. The page never requests location or weather data.
- **Clock.** Local time follows the visitor’s system time zone. Dragging the slider enters Fixed time. Fast-forward runs through a day in about 192 seconds. Select Local time to return to the system clock.
- **Music.** The passenger starts with the earbud in. The page attempts autoplay. If the browser blocks sound, the player shows “Click for sound” until a user gesture. Pausing music removes the earbud. Resuming puts it back. Changing weather or time preserves a manual pause.
- **Motion.** Pause scene controls visual motion independently of music. A system preference for reduced motion starts the scene paused. The text interaction remains available.

After changing the layout, check a narrow phone and a desktop viewport. Verify that the portrait responds inside the center window, captions stay legible and the controls fit. Test the slider on both sides of 06:00 and 18:00 with sound enabled. These browser checks complement the automated tests.

## Assets and credits

- [assets/art](assets/art) contains the finished passenger and hand illustrations. The original personal photos are unnecessary for the build and are excluded.
- [assets/audio](assets/audio) contains the approved solo piano loops. `It-Must-Be-Love.wav` plays from 06:00 to just before 18:00. `Soiree.wav` plays overnight. The loops use rendered piano samples. Each array in [beats.json](assets/audio/beats.json) contains 96 beat positions in seconds and the loop endpoint. Keep each WAV paired with its timing data so the head movement stays in sync.
- The arrangements use [Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander) samples by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The samples were transposed, filtered, sequenced and mixed. Keep the credits in the footer. Check permissions for the underlying compositions separately before public distribution.
- [Instrument Sans](assets/fonts/instrument-sans/) is a local variable Latin font from `@fontsource-variable/instrument-sans` 5.3.1. The [SIL Open Font License](assets/fonts/instrument-sans/OFL.txt) is included in the portable page.

## Next session · Multiple pages

Start from the editable source and keep the root HTML as a visual reference. The current navigation uses `#about`, `#research` and `#cv`. The preview server handles only `/` and `/index.html`.

1. Decide which sections need their own pages. Update the build outputs and preview routes together. Replace the fixed `nav a:first-of-type` underline with an active link based on `aria-current="page"`.
2. Decide whether music should continue across navigation. Full page loads reset the audio context, scene clock mode and random weather. Continuous playback requires keeping the player mounted during navigation.
3. Keep the train scripts on pages that render the matching scene elements. Share typography and navigation without duplicating the embedded audio and artwork on every page.
4. Update the single-page anchor tests when routes change. Preserve English-only copy and keep essential information visible without using the greeting.

