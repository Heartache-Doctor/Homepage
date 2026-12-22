import { createServer } from 'node:http'
import { render } from './render.mjs'

const host = '127.0.0.1'
const port = Number(process.env.PORT || 4173)
const server = createServer((req, res) => {
  const path = req.url.split('?')[0]
  if (path !== '/' && path !== '/index.html') {
    res.writeHead(404).end()
    return
  }
  try {
    const html = render()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(html)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end('Build failed. Check the terminal.')
  }
})
server.listen(port, host, () => console.log('Preview at http://' + host + ':' + server.address().port))

