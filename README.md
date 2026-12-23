# Night Train · Jin Song

The site has three English-language views. Home, Research and Projects share one illustrated scene and music player. Each view has its own URL. The portrait greeting is optional.

**Open [index.html](index.html) directly in a modern browser.** It contains the artwork, piano loops, beat maps, font, styles and scripts. It works offline, including when copied to another folder on its own. The footer on every view holds Jin’s email and profile links.

The page text in [src/index.html](src/index.html) is written for the site and approved by Jin. Keep its facts consistent with [CV.pdf](CV.pdf). The CV link downloads that PDF, which stays separate from the portable HTML. **When deploying, upload `index.html` and `CV.pdf` to the same folder.** All site paths are relative, so any folder works.

## Navigation

| Destination | URL suffix | Behavior |
| --- | --- | --- |
| Home | `#/home` or no fragment | The train returns from the left and stops at the original portrait. |
| Research | `#/research` | Ongoing research and publications |
| Projects | `#/projects` | Startup and projects |
| CV | `./CV.pdf` | Download without changing the current view |

On leaving Home, the train takes 1.5 seconds to depart. The page then scrolls past the first third of the city illustration. The navigation stays pinned to the top of the window while scrolling. Switching between inner views lights the bridge in the direction of travel. Browser back and forward preserve the active scene and player.

## Edit and preview

Use Node.js with npm for development. The project was tested with Node.js 24.18.0 and uses only built-in modules. No package installation, API keys or network access are required.

1. Open a terminal in the project root and run `npm start`.
2. Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Edit files under `src/` or `assets/`, save and refresh the browser. The preview server renders from source on every request. Press Ctrl+C to stop it.
3. Run the following commands from the project root to refresh and check the portable copy.

```sh
npm run build
npm test
```

The build overwrites the root `index.html` (about 22.4 MiB). Keep edits in the source files. Opening `src/index.html` directly will show an unstyled template. The preview server leaves the portable file unchanged until you build it. The build and tests work without local design studies or browser screenshots. Git ignores those folders (`prototypes/` and `output/`).

On Windows, use `npm.cmd` in place of `npm` if PowerShell blocks the npm script. The equivalent commands are `node tools/preview.mjs`, `node tools/build.mjs` and `node --test tests/site.test.mjs`. To change the preview port in PowerShell, set `$env:PORT = 4174` before starting the server.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [src/index.html](src/index.html) | Page title, navigation, player, controls, profile, inner views, CV link and contact footer |
| [src/styles/layout.css](src/styles/layout.css) | Colors, type, responsive layout, scrolling scenery, weather states and controls |
| [src/styles/greeting.css](src/styles/greeting.css) | Portrait hit area, keyboard focus and captions |
| [src/styles/navigation.css](src/styles/navigation.css) | Navigation, panel layout, train layers and responsive scene crop |
| [src/scripts/portrait.js](src/scripts/portrait.js) | SVG layers for the passenger, eyes, hand, earbud and cord |
| [src/scripts/carriage.js](src/scripts/carriage.js) | Train, windows, city, river, bridge and grain |
| [src/scripts/music.js](src/scripts/music.js) | Web Audio playback, autoplay fallback, track selection and beat lookup |
| [src/scripts/weather.js](src/scripts/weather.js) | Random weather, palettes, clouds, rain and snow |
| [src/scripts/greeting.js](src/scripts/greeting.js) | English dialogue, timing, dismissal, gaze and nod |
| [src/scripts/motion.js](src/scripts/motion.js) | Local clock, sky, animation loop, earphone gesture and startup |
| [src/scripts/coaches.js](src/scripts/coaches.js) | Additional carriages and the arriving cab, reusing Home’s window artwork |
| [src/scripts/river.js](src/scripts/river.js) | Skyline, bridge, reflections and precipitation outside the train |
| [src/scripts/navigation.js](src/scripts/navigation.js) | Routes, history, entry and departure, bridge lights and reading position |
| [tools/render.mjs](tools/render.mjs) | Script order, asset paths and inlining for both preview and build |
| [tests/site.test.mjs](tests/site.test.mjs) | Build freshness, script syntax, embedded assets, language, navigation and audio timing |

The browser scripts share one classic script scope. [tools/render.mjs](tools/render.mjs) defines the load order. Keep the `<!-- STYLES -->` and `<!-- SCRIPTS -->` insertion points in the template. The portrait overlay and weather canvas follow the same 1440 × 370 SVG crop. Check both if changing the scene dimensions.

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
- The arrangements use [Salamander Grand Piano](https://github.com/Tonejs/audio/tree/master/salamander) samples by Alexander Holm under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The samples were transposed, filtered, sequenced and mixed. The visible footer credit was removed at Jin’s request. The attribution remains in [music.js](src/scripts/music.js), which is embedded in the page source. Decide on a visible credit before publishing. Check permissions for the underlying compositions separately before public distribution.
- [Instrument Sans](assets/fonts/instrument-sans/) is a local variable Latin font from `@fontsource-variable/instrument-sans` 5.3.1. The [SIL Open Font License](assets/fonts/instrument-sans/OFL.txt) is included in the portable page.
