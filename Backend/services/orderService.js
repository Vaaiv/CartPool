import { inTransaction } from '../db/inTransaction.js'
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
       orders.started_by AS "starterId", (orders.started_by = $2) AS "isStarter",
       (orders.sent_at IS NOT NULL) AS "isSent",
       -- Seconds, not a time, because the clock on a phone can be wrong.
       CASE WHEN orders.deadline_at IS NOT NULL
         THEN GREATEST(0, EXTRACT(EPOCH FROM orders.deadline_at - now()))::int
       END AS "secondsLeft",
       (orders.sent_at IS NULL OR orders.started_by = $2 OR orders.deadline_at > now())
         IS TRUE AS "canAdd",
       ARRAY(
         SELECT asker.display_name FROM time_requests
         JOIN users AS asker ON asker.id = time_requests.user_id
         WHERE time_requests.order_id = orders.id ORDER BY asker.display_name
       ) AS "timeRequests",
       EXISTS (
         SELECT 1 FROM time_requests WHERE order_id = orders.id AND user_id = $2
       ) AS "hasAskedForTime",
       -- Everyone in the group, and if they are done adding.
       (
         SELECT json_agg(json_build_object(
           'userId', users.id,
           'name', users.display_name,
           'isMe', users.id = $2,
           'isDone', done_adding.user_id IS NOT NULL,
           'hasItems', EXISTS (
             SELECT 1 FROM cart_items
             WHERE cart_items.order_id = orders.id AND cart_items.user_id = users.id
           )
         ) ORDER BY everyone.joined_at, everyone.id)
         FROM members AS everyone
         JOIN users ON users.id = everyone.user_id
         LEFT JOIN done_adding ON done_adding.order_id = orders.id
           AND done_adding.user_id = everyone.user_id
         WHERE everyone.group_id = orders.group_id
       ) AS "people"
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
    `SELECT orders.id, orders.name, users.display_name AS "startedBy",
       (orders.started_by = $3) AS "isStarter",
       (orders.finished_at IS NOT NULL) AS "isClosed",
       orders.tax_cents AS "taxCents"
     FROM orders
     JOIN users ON users.id = orders.started_by
     JOIN members ON members.group_id = orders.group_id AND members.user_id = $3
     WHERE orders.group_id = $1 AND orders.id = $2`,
    [groupId, orderId, userId],
  )
  return result.rows[0] ?? null
}

// Every order that was placed on Walmart, newest first.
// Cancelled orders have no sent_at, so they are left out. Missing items don't count.
// taxCents is null while the starter still has to add the tax.
export async function findPastOrders(groupId, userId) {
  const result = await pool.query(
    `SELECT orders.id, orders.name, users.display_name AS "startedBy",
       (orders.started_by = $2) AS "isStarter",
       orders.finished_at AS "orderedAt", orders.tax_cents AS "taxCents",
       COALESCE(sum(cart_items.quantity), 0)::int AS "itemCount",
       COALESCE(sum(
         COALESCE(cart_items.final_cents, cart_items.price_cents * cart_items.quantity)
       ), 0)::int AS "totalCents"
     FROM orders
     JOIN users ON users.id = orders.started_by
     LEFT JOIN cart_items ON cart_items.order_id = orders.id
       AND cart_items.missing_at IS NULL
     WHERE orders.group_id = $1 AND orders.finished_at IS NOT NULL
       AND orders.sent_at IS NOT NULL
     GROUP BY orders.id, users.display_name
     ORDER BY orders.finished_at DESC, orders.id DESC`,
    [groupId, userId],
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
      `UPDATE orders SET finished_at = now(), sent_at = NULL, deadline_at = NULL
       WHERE id = $1 AND finished_at IS NULL
       RETURNING group_id AS "groupId"`,
      [orderId],
    )
    if (result.rows.length === 0) {
      await client.query('ROLLBACK')
      return false
    }

    await client.query(
      `INSERT INTO notifications (user_id, order_id, kind)
       SELECT user_id, $1, 'cancelled' FROM members
       WHERE group_id = $2 AND user_id <> $3
         -- Done without any items means "nothing for me", so don't bother them.
         AND NOT (
           EXISTS (SELECT 1 FROM done_adding WHERE order_id = $1 AND user_id = members.user_id)
           AND NOT EXISTS (SELECT 1 FROM cart_items WHERE order_id = $1 AND user_id = members.user_id)
         )`,
      [orderId, result.rows[0].groupId, userId],
    )
    // After the notifications, because those look at who has items.
    await client.query('DELETE FROM cart_items WHERE order_id = $1', [orderId])
    await client.query('DELETE FROM time_requests WHERE order_id = $1', [orderId])
    // "You can order now" is not true for a cancelled order.
    await client.query("DELETE FROM notifications WHERE order_id = $1 AND kind = 'all_done'", [
      orderId,
    ])
    await client.query('COMMIT')
    return true
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// Saves the tax and the changed prices from the Walmart receipt, so everyone sees
// the same bill. In one transaction, so a bill is never half saved.
// Returns false if the order was never placed on Walmart.
export function saveBill(orderId, taxCents, prices) {
  return inTransaction(async (client) => {
    const result = await client.query(
      `UPDATE orders SET tax_cents = $2
       WHERE id = $1 AND finished_at IS NOT NULL AND sent_at IS NOT NULL`,
      [orderId, taxCents],
    )
    if (result.rowCount === 0) {
      return false
    }

    for (const price of prices) {
      // order_id makes sure nobody changes an item of another order.
      await client.query('UPDATE cart_items SET final_cents = $3 WHERE id = $1 AND order_id = $2', [
        price.itemId,
        orderId,
        price.cents,
      ])
    }
    return true
  })
}
