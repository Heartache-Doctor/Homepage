import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { render } from './render.mjs'

const host = '127.0.0.1'
const port = Number(process.env.PORT || 4173)
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/CV.pdf') {
    try {
      const pdf = await readFile(new URL('../CV.pdf', import.meta.url))
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="CV.pdf"',
        'Cache-Control': 'no-store'
      }).end(pdf)
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
    }
    return
  }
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

