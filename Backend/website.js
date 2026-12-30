import { fileURLToPath } from 'node:url'
import express from 'express'

// The finished website, made by "npm run build" in the Frontend folder.
const WEBSITE_FOLDER = fileURLToPath(new URL('../Frontend/dist', import.meta.url))

// Sends the website to the browser. Call this after all the /api routes.
export function serveWebsite(app) {
  // Nothing under /api may fall through to the website below.
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found.' })
  })

  // Vite puts a code in these file names that changes with their content,
  // so the browser can keep them for a year.
  app.use(
    '/assets',
    express.static(WEBSITE_FOLDER + '/assets', { immutable: true, maxAge: '1y', fallthrough: false }),
  )
  app.use(express.static(WEBSITE_FOLDER))

  // /carts/5 is not a file. React Router reads the address and shows the right page.
  app.get('/{*path}', (req, res) => {
    res.sendFile('index.html', { root: WEBSITE_FOLDER })
  })
}
