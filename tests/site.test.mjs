import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Script } from 'node:vm'
import { render } from '../tools/render.mjs'

const read = path => readFileSync(new URL('../' + path, import.meta.url))
const html = render()

test('the portable homepage is current and contains the runtime assets', () => {
  assert.ok(read('index.html').equals(Buffer.from(html)), 'Run npm run build after editing the source.')
  assert.ok(!/__[A-Z]+__|<!-- (STYLES|SCRIPTS) -->/.test(html))
  assert.ok(!/file:\/\/|<script[^>]+src=|<link\b|@import\b/i.test(html))
  assert.ok(html.includes('data:font/woff2;base64,'))
  assert.equal(html.split('data:image/png;base64,').length - 1, 2)
  const script = html.match(/<script>([\s\S]*?)<\/script>/)
  assert.ok(script)
  new Script(script[1], { filename: 'homepage.js' })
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
  assert.ok(!markup.includes('<section id="cv"'))
  assert.doesNotMatch(markup, /(?:href|src)="\/(?!\/)/, 'Keep site paths relative.')
  assert.doesNotMatch(markup, /data-look=|data-motion=|id="slow"|id="again"/)
})

test('music and the earbud are off until the visitor presses Play', () => {
  const music = read('src/scripts/music.js').toString()
  assert.match(music, /playing=false,wearing=false/)
  assert.match(music, /let wanted=false/)
  assert.match(read('src/scripts/motion.js').toString(), /let progress=0,/)
  assert.ok(html.includes('<span id="musicText">Play music</span>'))
  assert.doesNotMatch(html, /Salamander|Alexander Holm|Click for sound/)
})

test('the scene follows the local clock and a random sky without a control panel', () => {
  const markup = html.slice(0, html.indexOf('<script>'))
  assert.doesNotMatch(markup, /data-climate|id="(?:climates|time|hour|speed|pause)"|type="range"|<select/)
  assert.match(read('src/scripts/weather.js').toString(), /weather=keysWeather\[Math\.floor\(Math\.random\(\)\*keysWeather\.length\)\]/)
  assert.match(read('src/scripts/motion.js').toString(), /now\.getHours\(\)/)
})

test('the preview and portable build include the same scene and navigation sources', () => {
  for (const name of ['coaches', 'river', 'navigation', 'greeting']) {
    assert.ok(html.includes(read('src/scripts/' + name + '.js').toString()))
  }
  assert.ok(html.includes(read('src/styles/navigation.css').toString()))
  assert.doesNotMatch(html, /prototypes\/|output\/playwright\//)
})

test('the Home greeting keeps its introduction and all 16 original weather replies', () => {
  // Pinned to the original root HTML before the navigation merge.
  const replies = {
    rain: ['Morning. The rain’s racing us.', 'Which raindrop will get there first?',
      'The rain gives every light a tail.', 'Hear that rain against the glass?'],
    snow: ['Morning. It’s snowing outside.', 'Look, the snow’s flying backwards.',
      'The streetlights turn the snow gold.', 'Even the station’s quiet in the snow.'],
    cloud: ['Morning. The sun’s still asleep.', 'That cloud’s been with us for miles.',
      'Still a little light under those clouds.', 'The moon’s hiding tonight.'],
    clear: ['Morning. We caught the first light.', 'The sun feels good in this seat.',
      'There goes the sun, past the bridge.', 'Do you like the window seat at night, too?']
  }
  let click, caption
  const button = {
    setAttribute() {},
    addEventListener(type, fn) { if (type === 'click') click = fn }
  }
  const subtitle = {
    style: {}, classList: { add() {} },
    replaceChildren(line) { caption = line.textContent }
  }
  const elements = {
    hello: button, subtitle, pane: { style: { setProperty() {} } },
    art: { clientWidth: 1440, clientHeight: 370 }
  }
  const context = {
    clock: 12, weather: 'clear',
    $: id => elements[id],
    document: {
      querySelector: () => ({ textContent: 'Jin Song' }),
      createElement: () => ({}), addEventListener() {}
    },
    window: { addEventListener() {} },
    ResizeObserver: class { observe() {} },
    performance, setTimeout() {}, clearTimeout() {}
  }
  new Script(read('src/scripts/greeting.js').toString()).runInNewContext(context)
  function exchange(expected) {
    click()
    assert.equal(caption, 'Hey, I’m Jin Song.')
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
for (const [part, filename] of Object.entries({ day: 'It-Must-Be-Love.wav', night: 'Soiree.wav' })) {
  test(part + ' piano loop is embedded and matches its beat map', () => {
    const audio = read('assets/audio/' + filename)
    assert.ok(html.includes(audio.toString('base64')))
    assert.equal(audio.toString('ascii', 0, 4), 'RIFF')
    assert.equal(audio.toString('ascii', 8, 12), 'WAVE')
    const bytesPerSecond = audio.readUInt32LE(28)
    const data = audio.indexOf('data', 36)
    assert.ok(data >= 36)
    const duration = audio.readUInt32LE(data + 4) / bytesPerSecond
    const beats = timing[part]
    assert.equal(beats[0], 0)
    assert.equal(beats.length, 97)
    assert.ok(beats.every((t, i) => Number.isFinite(t) && (!i || t > beats[i - 1])))
    assert.ok(Math.abs(duration - beats.at(-1)) < 0.001)
  })
}

