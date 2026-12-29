import { fileURLToPath } from 'node:url'
import express from 'express'

const app = express()
const host = '127.0.0.1'
const port = Number(process.env.PORT) || 3000
const webRoot = fileURLToPath(new URL('../../web/dist', import.meta.url))

app.disable('x-powered-by')
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

// Built files carry a content hash in their name; a missing one is a 404, never the app's page.
app.use('/assets', express.static(`${webRoot}/assets`, { immutable: true, maxAge: '1y', fallthrough: false }))
app.use(express.static(webRoot))

// The app routes in the browser, so every other address opens its page.
app.get('/{*path}', (_req, res) => {
  res.set('Cache-Control', 'no-cache')
  res.sendFile('index.html', { root: webRoot })
})

app.listen(port, host, (error) => {
  if (error) throw error
  console.log(`server listening on ${host}:${port}`)
})
