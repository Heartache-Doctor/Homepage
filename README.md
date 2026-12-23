# Night Train

The personal homepage of Jin Song, set in an illustrated night train.

The train follows the visitor's local time, from dawn to night, and each visit brings rain, snow, clouds or a clear sky. Home, Research and Projects share one moving scene. Click the passenger to say hello, or press play and they put in an earbud.

The site is plain HTML, CSS and JavaScript with no dependencies. The build puts the page, artwork and font into one [index.html](index.html). The music is a separate download that starts only when a visitor presses play.

## Run it locally

You need [Node.js](https://nodejs.org). There is nothing to install.

```sh
npm start        # preview at http://127.0.0.1:4173
npm run build    # write index.html
npm test         # check the build
```

The preview reads the source files on every request, so save and refresh to see a change. If PowerShell blocks `npm`, use `npm.cmd`.

## Edit the site

**Edit `src/`, not the `index.html` in the root folder. Every build overwrites that file.**

| To change | Edit |
| --- | --- |
| Text and links | [src/index.html](src/index.html) |
| What the passenger says | [src/scripts/greeting.js](src/scripts/greeting.js) |
| Colors, type and page layout | [src/styles/layout.css](src/styles/layout.css) |
| Tab icon and share picture | `assets/share/` |
| The CV | Replace [CV.pdf](CV.pdf) and keep the name |

To add a project, copy the InterFlow AI `<article>` in `src/index.html` into the empty `<div>` under the second "Projects" heading. Then run the build and the tests.

## Publish

Upload these files to any static host and keep the folders as they are:

```text
index.html
CV.pdf
assets/audio/It-Must-Be-Love.flac
assets/audio/Soiree.flac
assets/share/
```

Before you publish, put the site's full address in `homepage` in [package.json](package.json) and run the build. LinkedIn and similar sites need it to show the preview picture.

All paths are relative, so a subfolder works too. Browsers block the music when `index.html` is opened straight from disk, so use `npm start` to hear it.

## How it is organized

```text
index.html          Built page, ready to publish
CV.pdf              CV offered in the navigation
src/index.html      Page content
src/styles/         layout: page · scene: illustration · greeting: captions
src/scripts/        Scene, music and navigation
assets/             Artwork, piano loops, beat times, font and share picture
tools/              Preview server and build
tests/              Automated checks
```

The scripts share one scope and load in this order, set in [tools/render.mjs](tools/render.mjs):

| Script | Role |
| --- | --- |
| `portrait.js` | The passenger's eyes, hand, earbud and cord |
| `carriage.js` | Drawing helpers, the Home carriage and the city outside |
| `music.js` | Player, day and night loops, beat position |
| `weather.js` | Random weather, sky tints, rain and snow |
| `greeting.js` | Dialogue, glance and nod |
| `motion.js` | Local clock, sky colors and the animation loop |
| `coaches.js` | The rest of the train |
| `river.js` | The river view behind the inner pages |
| `navigation.js` | Routes and the transitions between views |

## Originals and compressed files

The site uses the compressed files. The originals stay in the same folders so you can convert them again.

| Original | Used on the site | Conversion |
| --- | --- | --- |
| `assets/audio/*.wav` | `*.flac` | Lossless |
| `assets/art/*.png` | `*.webp` | Quality 90 |

After changing an original, convert it with [FFmpeg](https://ffmpeg.org), then run the build and the tests:

```sh
ffmpeg -i assets/audio/Soiree.wav -compression_level 12 assets/audio/Soiree.flac
ffmpeg -i assets/art/hand.png -c:v libwebp -quality 90 assets/art/hand.webp
```

## Good to know

- **Time.** The page uses the clock and time zone of the visitor's device. It never asks for their location. To preview another hour, run `localHour = () => 21.5` in the browser console. Reload to undo it.
- **Music.** The page is silent until the visitor presses play. Only the loop for that time of day is downloaded. One loop plays from 06:00 to 18:00 and the other overnight. The passenger nods along using [beats.json](assets/audio/beats.json), so replace a loop and its beat times together.
- **Reduced motion.** If the visitor's system asks for less motion, the scene stays still. Music, dialogue and navigation still work.

## Credits

The typeface is [Instrument Sans](https://github.com/Instrument/instrument-sans), used under the [SIL Open Font License](assets/fonts/instrument-sans/OFL.txt).
