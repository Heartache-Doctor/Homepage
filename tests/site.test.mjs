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
  assert.ok(/<h1>[^<]+<\/h1>\s*<p>[^<]+<\/p>/.test(markup))
  for (const id of ['about', 'research', 'cv']) {
    assert.ok(markup.includes('href="#' + id + '"'))
    assert.ok(markup.includes('<section id="' + id + '"'))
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

