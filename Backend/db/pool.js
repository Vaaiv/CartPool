import pg from 'pg'

// A pool keeps a few database connections open and shares them between requests.
// Opening a new connection for every request would be slower.
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Give up after 5 seconds if the database can't be reached.
  connectionTimeoutMillis: 5000,
})

// Without this, losing an unused connection would crash the whole server.
pool.on('error', (error) => {
  console.error('Database connection lost:', error.message)
})

export default pool
