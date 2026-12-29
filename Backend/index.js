// Loads the values from .env. This must be the first import.
import 'dotenv/config'
import express from 'express'
import pool from './db/pool.js'
import productRoutes from './routes/productRoutes.js'

const app = express()
const PORT = 5000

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

// 'localhost' means only this computer can reach the server.
app.listen(PORT, 'localhost', (error) => {
  if (error) {
    console.error('Server could not start:', error.message)
    process.exit(1)
  }
  console.log('Server running on http://localhost:' + PORT)
})
