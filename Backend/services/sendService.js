import pool from '../db/pool.js'

// Works out which items still have to go to the Walmart cart,
// and remembers them as sent. Walmart adds items every time the link opens,
// so without this a second click would add everything twice.
// With sendAll true, we forget what was sent and send everything again.
export async function takeUnsentItems(orderId, sendAll) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    // Lock the order, so a double click is handled one click at a time.
    await client.query('SELECT id FROM orders WHERE id = $1 FOR UPDATE', [orderId])

    if (sendAll) {
      await client.query('DELETE FROM sent_items WHERE order_id = $1', [orderId])
    }

    // Everyone's items together, minus what was already sent.
    const result = await client.query(
      `SELECT totals.walmart_id AS "walmartId",
         totals.quantity - COALESCE(sent_items.quantity, 0) AS quantity
       FROM (
         SELECT walmart_id, sum(quantity)::int AS quantity
         FROM cart_items WHERE order_id = $1 GROUP BY walmart_id
       ) AS totals
       LEFT JOIN sent_items ON sent_items.order_id = $1
         AND sent_items.walmart_id = totals.walmart_id
       WHERE totals.quantity > COALESCE(sent_items.quantity, 0)
       ORDER BY totals.walmart_id`,
      [orderId],
    )

    for (const item of result.rows) {
      await client.query(
        `INSERT INTO sent_items (order_id, walmart_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (order_id, walmart_id)
         DO UPDATE SET quantity = sent_items.quantity + EXCLUDED.quantity`,
        [orderId, item.walmartId, item.quantity],
      )
    }

    await client.query('COMMIT')
    return result.rows
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// True once the order was sent to Walmart at least once.
export async function wasSent(orderId) {
  const result = await pool.query('SELECT 1 FROM sent_items WHERE order_id = $1 LIMIT 1', [
    orderId,
  ])
  return result.rows.length > 0
}
