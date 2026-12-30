import pool from '../db/pool.js'

// PostgreSQL's code for "this breaks a UNIQUE rule".
const DUPLICATE_ERROR = '23505'

// Starts an order and notifies everyone else in the group, in one transaction.
// Returns null if the group already has an open order.
export async function startOrder(groupId, name, userId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query(
      `INSERT INTO orders (group_id, started_by, name)
       VALUES ($1, $2, $3)
       RETURNING id, name`,
      [groupId, userId, name],
    )
    const order = result.rows[0]

    // One notification for each member, except the person who started it.
    await client.query(
      `INSERT INTO notifications (user_id, order_id)
       SELECT user_id, $1 FROM members WHERE group_id = $2 AND user_id <> $3`,
      [order.id, groupId, userId],
    )
    await client.query('COMMIT')
    return order
  } catch (error) {
    await client.query('ROLLBACK')
    if (error.code === DUPLICATE_ERROR) {
      return null
    }
    throw error
  } finally {
    client.release()
  }
}

// Returns null if the group has no open order.
// isStarter is true only for the person who started it. Only they can order or cancel.
export async function findOpenOrder(groupId, userId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name, users.display_name AS "startedBy",
       (orders.started_by = $2) AS "isStarter"
     FROM orders
     JOIN users ON users.id = orders.started_by
     JOIN members ON members.group_id = orders.group_id AND members.user_id = $2
     WHERE orders.group_id = $1 AND orders.finished_at IS NULL`,
    [groupId, userId],
  )
  return result.rows[0] ?? null
}

// Any order of this group, open or closed. The bill page uses it.
// Returns null if it doesn't exist or this user is not in the group.
export async function findOrder(groupId, orderId, userId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name,
       (orders.started_by = $3) AS "isStarter",
       (orders.finished_at IS NOT NULL) AS "isClosed"
     FROM orders
     JOIN members ON members.group_id = orders.group_id AND members.user_id = $3
     WHERE orders.group_id = $1 AND orders.id = $2`,
    [groupId, orderId, userId],
  )
  return result.rows[0] ?? null
}

// Every order that was sent to Walmart, newest first.
// Cancelled orders have nothing in sent_items, so they are left out.
export async function findPastOrders(groupId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name, users.display_name AS "startedBy",
       orders.finished_at AS "orderedAt",
       COALESCE(sum(cart_items.quantity), 0)::int AS "itemCount",
       COALESCE(sum(cart_items.price_cents * cart_items.quantity), 0)::int AS "totalCents"
     FROM orders
     JOIN users ON users.id = orders.started_by
     LEFT JOIN cart_items ON cart_items.order_id = orders.id
     WHERE orders.group_id = $1 AND orders.finished_at IS NOT NULL
       AND EXISTS (SELECT 1 FROM sent_items WHERE sent_items.order_id = orders.id)
     GROUP BY orders.id, users.display_name
     ORDER BY orders.finished_at DESC, orders.id DESC`,
    [groupId],
  )
  return result.rows
}

// Closes the order, removes everyone's items and notifies the others,
// in one transaction: all of it happens or none of it.
// Returns false if the order was already ordered or cancelled.
export async function cancelOrder(orderId, userId) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    // This also locks the order, so nobody can add an item or place it meanwhile.
    const result = await client.query(
      `UPDATE orders SET finished_at = now()
       WHERE id = $1 AND finished_at IS NULL
       RETURNING group_id AS "groupId"`,
      [orderId],
    )
    if (result.rows.length === 0) {
      await client.query('ROLLBACK')
      return false
    }

    await client.query('DELETE FROM cart_items WHERE order_id = $1', [orderId])
    await client.query('DELETE FROM sent_items WHERE order_id = $1', [orderId])
    await client.query(
      `INSERT INTO notifications (user_id, order_id, kind)
       SELECT user_id, $1, 'cancelled' FROM members WHERE group_id = $2 AND user_id <> $3`,
      [orderId, result.rows[0].groupId, userId],
    )
    await client.query('COMMIT')
    return true
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
