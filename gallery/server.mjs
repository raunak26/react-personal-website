import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const port = Number(process.env.PORT || 4192)
const files = new Map([
  ['/index.html', 'text/html; charset=utf-8'],
  ['/RaunakAnand_Resume.pdf', 'application/pdf'],
  ['/images/profile.jpg', 'image/jpeg'],
  ['/images/me.png', 'image/png'],
  ['/robots.txt', 'text/plain; charset=utf-8']
])

createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/work') return res.writeHead(307, { Location: '/' }).end()
  const file = path === '/' ? '/index.html' : path
  if (!files.has(file)) return res.writeHead(404).end()
  try {
    const body = await readFile(new URL('./dist' + file, import.meta.url))
    res.writeHead(200, { 'Content-Type': files.get(file), 'Cache-Control': 'no-store' })
    res.end(body)
  } catch {
    res.writeHead(500).end('Run npm run build first.')
  }
}).listen(port, '127.0.0.1', () => console.log('Gallery at http://127.0.0.1:' + port))
