// Loads the values from .env. This must be the first import.
import 'dotenv/config'
import cookieParser from 'cookie-parser'
import express from 'express'
import pool from './db/pool.js'
import authRoutes from './routes/authRoutes.js'
import groupRoutes from './routes/groupRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import productRoutes from './routes/productRoutes.js'

const app = express()
// Hosting services choose the port themselves. On our computer it's 5000.
const PORT = process.env.PORT || 5000

// Turns JSON sent by the browser into req.body, and its cookies into req.cookies.
app.use(express.json())
app.use(cookieParser())

// A quick way to check that the server and the database are working.
app.get('/api/health', async (req, res) => {
  try {
    // The smallest possible query. It only works if the database answers.
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'ok' })
  } catch (error) {
    // Some connection errors have a code but no message.
    console.error('Database check failed:', error.message || error.code)
    res.status(503).json({ status: 'error', database: 'not connected' })
  }
})

// Every address starting with /api/products is handled in productRoutes.js.
app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/groups', groupRoutes)
app.use('/api/notifications', notificationRoutes)

// Any error that a route didn't handle ends up here. It must come after the routes.
app.use((error, req, res, next) => {
  // For example, the browser sent broken JSON.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'The request could not be read.' })
  }

  console.error('Request failed:', error.message || error.code)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

// 'localhost' means only this computer can reach the server.
app.listen(PORT, 'localhost', (error) => {
  if (error) {
    console.error('Server could not start:', error.message)
    process.exit(1)
  }
  console.log('Server running on http://localhost:' + PORT)
})
