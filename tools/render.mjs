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

// The tab icon and the card shown when someone shares the link. The description
// is the first paragraph on Home. Other sites only load the picture from a full
// address, so set "homepage" in package.json once the site has one.
function shareTags(page) {
  const { homepage } = JSON.parse(text('package.json'))
  const address = path => (homepage ? new URL(path, homepage.replace(/\/*$/, '/')).href : path)
  const [, title] = page.match(/<title>(.*?)<\/title>/)
  const [, intro] = page.match(/<h1>.*?<\/h1>\s*<p>([\s\S]*?)<\/p>/)
  const [, alt] = page.match(/id="art" role="img" aria-label="([^"]*)"/)
  const description = intro
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replaceAll('"', '&quot;')
  const meta = (key, name, content) => `<meta ${key}="${name}" content="${content}">`
  return [
    meta('name', 'description', description),
    meta('name', 'theme-color', '#101a2c'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    ...(homepage ? [meta('property', 'og:url', address('./'))] : []),
    meta('property', 'og:image', address('./assets/share/preview.jpg')),
    meta('property', 'og:image:width', 1200),
    meta('property', 'og:image:height', 630),
    meta('property', 'og:image:alt', alt),
    meta('name', 'twitter:card', 'summary_large_image'),
    '<link rel="icon" href="./assets/share/icon.png" sizes="180x180" type="image/png">',
    '<link rel="icon" href="./assets/share/icon.svg" sizes="any" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="./assets/share/icon.png">'
  ].join('\n  ')
}

export function render() {
  const font = 'assets/fonts/instrument-sans/'
  const styles = [
    '/*\n' + text(font + 'OFL.txt') + '\n*/',
    text(font + 'font.css').replace(
      /\.\/(\w+\.woff2)/g,
      (_, name) => 'data:font/woff2;base64,' + base64(font + name)
    ),
    text('src/styles/layout.css'),
    text('src/styles/scene.css'),
    text('src/styles/greeting.css')
  ].join('\n')

  const assets = {
    __PORTRAIT__: 'data:image/webp;base64,' + base64('assets/art/passenger.webp'),
    __HAND__: 'data:image/webp;base64,' + base64('assets/art/hand.webp'),
    __TIMING__: JSON.stringify(JSON.parse(text('assets/audio/beats.json')))
  }
  const scripts = order
    .map(name => text('src/scripts/' + name + '.js'))
    .join('\n;\n')
    .replace(/__[A-Z]+__/g, key => {
      if (!Object.hasOwn(assets, key)) throw new Error('Unknown asset ' + key)
      return assets[key]
    })

  const page = text('src/index.html')
  return page
    .replace('<!-- SHARE -->', () => shareTags(page))
    .replace('<!-- STYLES -->', () => '<style>\n' + styles + '\n</style>')
    .replace('<!-- SCRIPTS -->', () => '<script>\n' + scripts + '\n</script>')
}
