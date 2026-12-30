import pool from './pool.js'

// Runs several database steps as one: all of them are saved, or none of them.
// run gets the connection to use, and its answer is passed back.
export async function inTransaction(run) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await run(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
