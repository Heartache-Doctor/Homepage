import { readFileSync } from 'node:fs'

const file = path => new URL('../' + path, import.meta.url)
const text = path => readFileSync(file(path), 'utf8')
const base64 = path => readFileSync(file(path)).toString('base64')

// The scripts share one scope, so this order matters. Navigation comes last
// and mounts the extra carriages and the river.
const order = [
  'portrait',
  'carriage',
  'music',
  'weather',
  'greeting',
  'motion',
  'coaches',
  'river',
  'navigation'
]

export function render() {
  const font = 'assets/fonts/instrument-sans/'
  const styles = [
    '/*\n' + text(font + 'OFL.txt') + '\n*/',
    text(font + 'font.css').replace(
      './latin.woff2',
      'data:font/woff2;base64,' + base64(font + 'latin.woff2')
    ),
    text('src/styles/layout.css'),
    text('src/styles/scene.css'),
    text('src/styles/greeting.css')
  ].join('\n')

  const assets = {
    __PORTRAIT__: 'data:image/png;base64,' + base64('assets/art/passenger.png'),
    __HAND__: 'data:image/png;base64,' + base64('assets/art/hand.png'),
    __DAY__: base64('assets/audio/It-Must-Be-Love.wav'),
    __NIGHT__: base64('assets/audio/Soiree.wav'),
    __TIMING__: JSON.stringify(JSON.parse(text('assets/audio/beats.json')))
  }
  const scripts = order
    .map(name => text('src/scripts/' + name + '.js'))
    .join('\n;\n')
    .replace(/__[A-Z]+__/g, key => {
      if (!Object.hasOwn(assets, key)) throw new Error('Unknown asset ' + key)
      return assets[key]
    })

  return text('src/index.html')
    .replace('<!-- STYLES -->', () => '<style>\n' + styles + '\n</style>')
    .replace('<!-- SCRIPTS -->', () => '<script>\n' + scripts + '\n</script>')
}
