import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { render } from './render.mjs'

// Serves the page from source on every request, plus the files it links to.
const host = '127.0.0.1'
const port = Number(process.env.PORT || 4173)
const types = {
  pdf: 'application/pdf',
  flac: 'audio/flac',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml'
}

async function respond(path) {
  if (path === '/' || path === '/index.html') {
    return [{ 'Content-Type': 'text/html; charset=utf-8' }, render()]
  }
  const [, type] = path.match(/^\/(?:CV|assets\/(?:audio|share)\/[\w-]+)\.(\w+)$/) || []
  if (types[type]) {
    return [{ 'Content-Type': types[type] }, await readFile(new URL('..' + path, import.meta.url))]
  }
}

const server = createServer(async (req, res) => {
  try {
    const found = await respond(req.url.split('?')[0])
    if (!found) return res.writeHead(404).end()
    const [headers, body] = found
    res.writeHead(200, { ...headers, 'Cache-Control': 'no-store' }).end(body)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end('Build failed. Check the terminal.')
  }
})
server.listen(port, host, () => console.log('Preview at http://' + host + ':' + port))
