import { writeFileSync } from 'node:fs'
import { render } from './render.mjs'

const html = render()
writeFileSync(new URL('../index.html', import.meta.url), html)
console.log('Built index.html (' + (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MiB)')

