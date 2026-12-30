import { inTransaction } from '../db/inTransaction.js'

// Remembers who is done adding items, so the starter knows when to order.
// Someone who is done but has no items doesn't want anything from this order.

// Returns false if the order is already ordered or cancelled.
export function markDone(orderId, userId) {
  return inTransaction(async (client) => {
    // The lock makes two people who press at the same moment go one by one.
    // Otherwise neither would notice that they were the last one.
    const result = await client.query(
      `SELECT started_by AS "startedBy", group_id AS "groupId",
         (sent_at IS NOT NULL) AS "isSent"
       FROM orders WHERE id = $1 AND finished_at IS NULL FOR UPDATE`,
      [orderId],
    )
    const order = result.rows[0]
    if (!order) {
      return false
    }

    const added = await client.query(
      `INSERT INTO done_adding (order_id, user_id) VALUES ($1, $2)
       ON CONFLICT DO NOTHING RETURNING user_id`,
      [orderId, userId],
    )
    // Pressed twice, or it is the starter, who needs no message about themselves.
    if (added.rows.length === 0 || userId === order.startedBy) {
      return true
    }

    // Once the items are at Walmart, people without items are left out,
    // so we don't wait for them.
    const waiting = await client.query(
      `SELECT 1 FROM members
       WHERE group_id = $1 AND user_id <> $2
         AND user_id NOT IN (SELECT user_id FROM done_adding WHERE order_id = $3)
         AND (NOT $4 OR user_id IN (SELECT user_id FROM cart_items WHERE order_id = $3))
       LIMIT 1`,
      [order.groupId, order.startedBy, orderId, order.isSent],
    )
    if (waiting.rows.length === 0) {
      await client.query(
        `INSERT INTO notifications (user_id, order_id, kind) VALUES ($1, $2, 'all_done')`,
        [order.startedBy, orderId],
      )
    }
    return true
  })
}

// This person is adding again. It uses the connection of the change it belongs to.
export async function clearDone(client, orderId, userId) {
  const result = await client.query(
    'DELETE FROM done_adding WHERE order_id = $1 AND user_id = $2',
    [orderId, userId],
  )
  // "Everyone is done" is not true anymore, so take that message back.
  if (result.rowCount > 0) {
    await client.query("DELETE FROM notifications WHERE order_id = $1 AND kind = 'all_done'", [
      orderId,
    ])
  }
}

export function markNotDone(orderId, userId) {
  return inTransaction((client) => clearDone(client, orderId, userId))
}
