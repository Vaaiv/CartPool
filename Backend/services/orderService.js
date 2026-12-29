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
// canSend is true only for the person who started it.
// canFinish is true for the person who started it and for the group's owner.
export async function findOpenOrder(groupId, userId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name, users.display_name AS "startedBy",
       (orders.started_by = $2) AS "canSend",
       (orders.started_by = $2 OR members.role = 'owner') AS "canFinish"
     FROM orders
     JOIN users ON users.id = orders.started_by
     JOIN members ON members.group_id = orders.group_id AND members.user_id = $2
     WHERE orders.group_id = $1 AND orders.finished_at IS NULL`,
    [groupId, userId],
  )
  return result.rows[0] ?? null
}

// Any order of this group, open or finished. The bill page uses it.
// Returns null if it doesn't exist or this user is not in the group.
export async function findOrder(groupId, orderId, userId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name
     FROM orders
     JOIN members ON members.group_id = orders.group_id AND members.user_id = $3
     WHERE orders.group_id = $1 AND orders.id = $2`,
    [groupId, orderId, userId],
  )
  return result.rows[0] ?? null
}

// The newest finished order, for the "last bill" link. Null if there is none.
export async function findLastOrderId(groupId) {
  const result = await pool.query(
    `SELECT id FROM orders
     WHERE group_id = $1 AND finished_at IS NOT NULL
     ORDER BY id DESC LIMIT 1`,
    [groupId],
  )
  return result.rows[0]?.id ?? null
}

export async function finishOrder(orderId) {
  await pool.query(
    'UPDATE orders SET finished_at = now() WHERE id = $1 AND finished_at IS NULL',
    [orderId],
  )
}
