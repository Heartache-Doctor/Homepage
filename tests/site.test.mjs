import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Script } from 'node:vm'
import { render } from '../tools/render.mjs'

const read = path => readFileSync(new URL('../' + path, import.meta.url))
const html = render()

test('the built homepage is current, contains its artwork and stays small', () => {
  assert.ok(
    read('index.html').equals(Buffer.from(html)),
    'Run npm run build after editing the source.'
  )
  assert.ok(!/__[A-Z]+__|<!-- (SHARE|STYLES|SCRIPTS) -->/.test(html))
  assert.ok(!/file:\/\/|<script[^>]+src=|<link rel="stylesheet|@import\b/i.test(html))
  assert.equal(html.split('data:font/woff2;base64,').length - 1, 2)
  assert.ok(!html.includes('url("./'), 'Fonts must be inlined.')
  assert.equal(html.split('data:image/webp;base64,').length - 1, 2)
  assert.ok(html.length < 2 * 1048576, 'Keep music and original artwork out of the page.')
  const script = html.match(/<script>([\s\S]*?)<\/script>/)
  assert.ok(script)
  new Script(script[1], { filename: 'homepage.js' })
})

test('the page has an icon and a share card that matches Home', () => {
  const content = name => html.match(new RegExp('="' + name + '" content="([^"]*)"'))?.[1]
  assert.equal(content('og:title'), 'Jin Song')
  const intro = html.match(/<h1>.*?<\/h1>\s*<p>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, '')
  assert.equal(content('description'), intro)
  assert.equal(content('og:description'), intro)
  assert.ok(content('og:image').endsWith('/assets/share/preview.jpg'))
  assert.equal(read('assets/share/preview.jpg').toString('hex', 0, 3), 'ffd8ff')
  const icons = [...html.matchAll(/<link rel="[^"]*icon" href="\.\/([^"]+)"/g)]
  assert.equal(icons.length, 3)
  for (const [, path] of icons) assert.ok(read(path).length)
})

test('the profile and navigation are available before the optional greeting', () => {
  const markup = html.slice(0, html.indexOf('<script>'))
  assert.ok(html.includes('<html lang="en">'))
  assert.ok(!/\p{Script=Han}|navigator\.languages?|:lang\(zh/i.test(html))
  assert.ok(markup.includes('aria-controls="subtitle"'))
  assert.ok(markup.includes('id="subtitle" role="status"'))
  assert.ok(/<h1>[^<]+<\/h1>\s*<p>[^<]+/.test(markup))
  for (const id of ['home', 'research', 'projects']) {
    assert.ok(markup.includes('href="#/' + id + '" data-route="' + id + '"'))
    if (id !== 'home') assert.ok(markup.includes('<section id="' + id + '"'))
  }
  assert.match(markup, /<footer>[\s\S]*mailto:[\s\S]*<\/footer>/)
  assert.ok(markup.includes('href="./CV.pdf" download="CV.pdf"'))
  assert.equal(read('CV.pdf').toString('latin1', 0, 5), '%PDF-')
  assert.doesNotMatch(markup, /(?:href|src)="\/(?!\/)/, 'Keep site paths relative.')
})

test('music and the earbud are off until the visitor presses Play', () => {
  const music = read('src/scripts/music.js').toString()
  for (const flag of ['playing', 'wearing', 'wanted']) {
    assert.match(music, new RegExp('\\b' + flag + ' = false\\b'))
  }
  assert.match(read('src/scripts/motion.js').toString(), /let progress = 0,/)
  assert.ok(html.includes('<span id="musicText">Play music</span>'))
})

test('the scene follows the local clock and a random sky without a control panel', () => {
  const markup = html.slice(0, html.indexOf('<script>'))
  assert.doesNotMatch(
    markup,
    /data-climate|id="(?:climates|time|hour|speed|pause)"|type="range"|<select/
  )
  assert.match(
    read('src/scripts/weather.js').toString(),
    /weather = kinds\[Math\.floor\(Math\.random\(\) \* kinds\.length\)\]/
  )
  assert.match(read('src/scripts/motion.js').toString(), /now\.getHours\(\)/)
  // Streetlights follow the same clock in every view.
  assert.match(read('src/scripts/motion.js').toString(), /setProperty\('--lamps'/)
  assert.match(read('src/scripts/navigation.js').toString(), /'--lamps'/)
  assert.match(html, /\.lamplight \{\s*opacity: var\(--lamps\);/)
})

test('the preview and portable build include the same scene and navigation sources', () => {
  for (const name of ['weather', 'greeting', 'motion', 'coaches', 'river', 'navigation']) {
    assert.ok(html.includes(read('src/scripts/' + name + '.js').toString()))
  }
  for (const name of ['layout', 'scene', 'greeting']) {
    assert.ok(html.includes(read('src/styles/' + name + '.css').toString()))
  }
})

test('the Home greeting keeps its introduction and all 16 weather replies', () => {
  const replies = {
    rain: [
      "Morning. The rain's racing us.",
      'Which raindrop will get there first?',
      'The rain gives every light a tail.',
      'Hear that rain against the glass?'
    ],
    snow: [
      "Morning. It's snowing outside.",
      "Look, the snow's flying backwards.",
      'The streetlights turn the snow gold.',
      "Even the station's quiet in the snow."
    ],
    cloud: [
      "Morning. The sun's still asleep.",
      "That cloud's been with us for miles.",
      'Still a little light under those clouds.',
      "The moon's hiding tonight."
    ],
    clear: [
      'Morning. We caught the first light.',
      'The sun feels good in this seat.',
      'There goes the sun, past the bridge.',
      'Do you like the window seat at night, too?'
    ]
  }
  let click, caption
  const button = {
    setAttribute() {},
    addEventListener(type, fn) {
      if (type === 'click') click = fn
    }
  }
  const subtitle = {
    style: {},
    classList: { add() {} },
    replaceChildren(line) {
      caption = line.textContent
    }
  }
  const elements = {
    hello: button,
    subtitle,
    pane: { style: { setProperty() {} } },
    art: { clientWidth: 1440, clientHeight: 370 }
  }
  const context = {
    clock: 12,
    weather: 'clear',
    $: id => elements[id],
    document: {
      querySelector: () => ({ textContent: 'Jin Song' }),
      createElement: () => ({}),
      addEventListener() {}
    },
    window: { addEventListener() {} },
    ResizeObserver: class {
      observe() {}
    },
    performance,
    setTimeout() {},
    clearTimeout() {}
  }
  new Script(read('src/scripts/greeting.js').toString()).runInNewContext(context)
  function exchange(expected) {
    click()
    assert.equal(caption, "Hey, I'm Jin Song.")
    click()
    assert.equal(caption, expected)
  }
  exchange('I study how AI behaves.')
  for (const [weather, lines] of Object.entries(replies)) {
    context.weather = weather
    for (const [i, hour] of [7, 13, 18, 22].entries()) {
      context.clock = hour
      exchange(lines[i])
    }
  }
})

const timing = JSON.parse(read('assets/audio/beats.json'))
for (const [part, name] of Object.entries({ day: 'It-Must-Be-Love', night: 'Soiree' })) {
  test(part + ' piano loop is lossless, loads on Play and matches its beat map', () => {
    const wav = read('assets/audio/' + name + '.wav')
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE')
    const data = wav.indexOf('data', 36)
    assert.ok(data >= 36)
    const size = wav.readUInt32LE(data + 4)
    const samples = wav.subarray(data + 8, data + 8 + size)

    // A FLAC file stores the MD5 of the samples it was made from.
    const flac = read('assets/audio/' + name + '.flac')
    assert.equal(flac.toString('ascii', 0, 4), 'fLaC')
    assert.equal(flac.toString('hex', 26, 42), createHash('md5').update(samples).digest('hex'))
    assert.ok(html.includes("src: './assets/audio/" + name + ".flac'"))

    const duration = size / wav.readUInt32LE(28)
    const beats = timing[part]
    assert.equal(beats[0], 0)
    assert.equal(beats.length, 97)
    assert.ok(beats.every((t, i) => Number.isFinite(t) && (!i || t > beats[i - 1])))
    assert.ok(Math.abs(duration - beats.at(-1)) < 0.001)
  })
}
