import pool from '../db/pool.js'

// Places the order: remembers what goes to Walmart and closes the order,
// so it moves to the past carts. Returns the items for the Walmart link,
// or null if the order is empty or was already ordered or cancelled.
export async function placeOrder(orderId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    // Locks the order, so a double click can't place it twice.
    // If anything below fails, ROLLBACK opens the order again.
    const orderResult = await client.query(
      `UPDATE orders SET finished_at = now()
       WHERE id = $1 AND finished_at IS NULL
       RETURNING id`,
      [orderId],
    )

    // Everyone's items together. Two people with the same milk become one line.
    const itemResult = await client.query(
      `SELECT walmart_id AS "walmartId", sum(quantity)::int AS quantity
       FROM cart_items WHERE order_id = $1
       GROUP BY walmart_id ORDER BY walmart_id`,
      [orderId],
    )

    if (orderResult.rows.length === 0 || itemResult.rows.length === 0) {
      await client.query('ROLLBACK')
      return null
    }

    for (const item of itemResult.rows) {
      await client.query(
        `INSERT INTO sent_items (order_id, walmart_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (order_id, walmart_id) DO UPDATE SET quantity = EXCLUDED.quantity`,
        [orderId, item.walmartId, item.quantity],
      )
    }

    await client.query('COMMIT')
    return itemResult.rows
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
