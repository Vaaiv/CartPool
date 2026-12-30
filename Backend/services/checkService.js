import { inTransaction } from '../db/inTransaction.js'
import { clearDone } from './doneService.js'

// Everything between "Order now" and "I placed the order".
// The starter sends the items to Walmart, sees which ones are missing there,
// and gives those people some time to add something else.
//
// Each function returns { problem } with a message for the user, or its result.

const CLOSED = 'This cart was already ordered or cancelled.'
const NOT_SENT = 'Send the items to Walmart first.'

// Locks the order, so changes to it happen one by one. Null if it is closed.
async function lockOpenOrder(client, orderId) {
  const result = await client.query(
    `SELECT id, started_by AS "startedBy", sent_at AS "sentAt"
     FROM orders WHERE id = $1 AND finished_at IS NULL FOR UPDATE`,
    [orderId],
  )
  return result.rows[0] ?? null
}

// Returns { items } with only what Walmart doesn't have yet, and remembers it as sent.
// Walmart adds items every time a link opens, so nothing may be sent twice.
export function sendNewItems(orderId) {
  return inTransaction(async (client) => {
    if (!(await lockOpenOrder(client, orderId))) {
      return { problem: CLOSED }
    }

    // Two people with the same milk become one line.
    const result = await client.query(
      `SELECT walmart_id AS "walmartId", sum(quantity - sent_quantity)::int AS quantity
       FROM cart_items
       WHERE order_id = $1 AND missing_at IS NULL AND quantity > sent_quantity
       GROUP BY walmart_id ORDER BY walmart_id`,
      [orderId],
    )
    if (result.rows.length === 0) {
      return { problem: 'There is nothing new to send to Walmart.' }
    }

    await client.query(
      'UPDATE cart_items SET sent_quantity = quantity WHERE order_id = $1 AND missing_at IS NULL',
      [orderId],
    )
    // COALESCE keeps the first time, if there already is one.
    await client.query('UPDATE orders SET sent_at = COALESCE(sent_at, now()) WHERE id = $1', [
      orderId,
    ])
    return { items: result.rows }
  })
}

// Marks items as missing, notifies the people who added them,
// and gives them some minutes to add something else.
export function markMissing(orderId, itemIds, minutes) {
  return inTransaction(async (client) => {
    const order = await lockOpenOrder(client, orderId)
    if (!order) {
      return { problem: CLOSED }
    }

    const result = await client.query(
      `UPDATE cart_items SET missing_at = now()
       WHERE order_id = $1 AND id = ANY($2::int[]) AND sent_quantity > 0 AND missing_at IS NULL
       RETURNING id, user_id AS "userId"`,
      [orderId, itemIds],
    )
    if (result.rows.length === 0) {
      return { problem: 'These items were already changed. Please check the list again.' }
    }

    // The starter already knows about their own items.
    const others = result.rows.filter((item) => item.userId !== order.startedBy)
    for (const item of others) {
      await client.query(
        `INSERT INTO notifications (user_id, order_id, kind, cart_item_id)
         VALUES ($1, $2, 'missing', $3)`,
        [item.userId, orderId, item.id],
      )
      // They have to choose something else, so they are not done anymore.
      await clearDone(client, orderId, item.userId)
    }

    if (others.length > 0) {
      // GREATEST keeps a longer deadline that someone already got.
      await client.query(
        `UPDATE orders
         SET deadline_at = GREATEST(deadline_at, now() + make_interval(mins => $2))
         WHERE id = $1`,
        [orderId, minutes],
      )
    }
    return {}
  })
}

// The starter found the item after all.
export function markFound(orderId, itemId) {
  return inTransaction(async (client) => {
    if (!(await lockOpenOrder(client, orderId))) {
      return { problem: CLOSED }
    }

    await client.query('UPDATE cart_items SET missing_at = NULL WHERE id = $1 AND order_id = $2', [
      itemId,
      orderId,
    ])
    await client.query(
      `DELETE FROM notifications
       WHERE order_id = $1 AND cart_item_id = $2 AND kind = 'missing'`,
      [orderId, itemId],
    )

    // Nobody else is missing something, so there is nothing to wait for.
    const waiting = await client.query(
      `SELECT 1 FROM cart_items
       JOIN orders ON orders.id = cart_items.order_id
       WHERE orders.id = $1 AND missing_at IS NOT NULL AND user_id <> started_by LIMIT 1`,
      [orderId],
    )
    if (waiting.rows.length === 0) {
      await client.query('UPDATE orders SET deadline_at = NULL WHERE id = $1', [orderId])
      await client.query('DELETE FROM time_requests WHERE order_id = $1', [orderId])
    }
    return {}
  })
}

// Someone with a missing item asks the starter for more time.
export function askForTime(orderId, userId) {
  return inTransaction(async (client) => {
    const order = await lockOpenOrder(client, orderId)
    if (!order) {
      return { problem: CLOSED }
    }

    const missing = await client.query(
      `SELECT 1 FROM cart_items
       WHERE order_id = $1 AND user_id = $2 AND missing_at IS NOT NULL LIMIT 1`,
      [orderId, userId],
    )
    if (missing.rows.length === 0 || order.startedBy === userId) {
      return { problem: 'Only people with a missing item can ask for more time.' }
    }

    const result = await client.query(
      `INSERT INTO time_requests (order_id, user_id) VALUES ($1, $2)
       ON CONFLICT DO NOTHING RETURNING user_id`,
      [orderId, userId],
    )
    // Asking twice sends only one notification.
    if (result.rows.length > 0) {
      await client.query(
        `INSERT INTO notifications (user_id, order_id, kind, from_user_id)
         VALUES ($1, $2, 'more_time', $3)`,
        [order.startedBy, orderId, userId],
      )
    }
    return {}
  })
}

// The starter gives more time, and everyone with a missing item hears about it.
export function giveTime(orderId, minutes) {
  return inTransaction(async (client) => {
    const order = await lockOpenOrder(client, orderId)
    if (!order) {
      return { problem: CLOSED }
    }

    // If the time was already up, the new minutes start now.
    const result = await client.query(
      `UPDATE orders
       SET deadline_at = GREATEST(deadline_at, now()) + make_interval(mins => $2)
       WHERE id = $1 AND deadline_at IS NOT NULL
       RETURNING id`,
      [orderId, minutes],
    )
    if (result.rows.length === 0) {
      return { problem: 'Nobody is replacing an item right now.' }
    }

    await client.query('DELETE FROM time_requests WHERE order_id = $1', [orderId])
    await client.query(
      `INSERT INTO notifications (user_id, order_id, kind)
       SELECT DISTINCT user_id, $1::int, 'time_added' FROM cart_items
       WHERE order_id = $1 AND missing_at IS NOT NULL AND user_id <> $2`,
      [orderId, order.startedBy],
    )
    return {}
  })
}

// The starter paid on Walmart. The order moves to the past carts
// after the starter saved the tax too.
export function finishOrder(orderId) {
  return inTransaction(async (client) => {
    const order = await lockOpenOrder(client, orderId)
    if (!order) {
      return { problem: CLOSED }
    }
    if (!order.sentAt) {
      return { problem: NOT_SENT }
    }

    const result = await client.query(
      `SELECT count(*)::int AS "itemCount",
         count(*) FILTER (WHERE quantity > sent_quantity)::int AS "newCount"
       FROM cart_items WHERE order_id = $1 AND missing_at IS NULL`,
      [orderId],
    )
    const { itemCount, newCount } = result.rows[0]
    if (itemCount === 0) {
      return { problem: 'Every item is missing, so there is nothing to order. Cancel the cart instead.' }
    }
    // Otherwise people would pay for items that never reached Walmart.
    if (newCount > 0) {
      return { problem: 'Someone added new items. Send them to Walmart first.' }
    }

    await client.query('UPDATE orders SET finished_at = now() WHERE id = $1', [orderId])
    await client.query('DELETE FROM time_requests WHERE order_id = $1', [orderId])
    return {}
  })
}

// On the bill: the starter says if an item really came with the order.
// The person who added it is notified, because they don't pay for a missing item.
export function setReceived(orderId, itemId, isReceived) {
  return inTransaction(async (client) => {
    // The last line skips an item that already has this state, so a double click
    // sends only one notification.
    const result = await client.query(
      `UPDATE cart_items SET missing_at = CASE WHEN $3 THEN NULL ELSE now() END
       FROM orders
       WHERE cart_items.id = $2 AND cart_items.order_id = $1
         AND orders.id = $1 AND orders.finished_at IS NOT NULL
         AND (cart_items.missing_at IS NULL) <> $3
       RETURNING cart_items.user_id AS "userId", orders.started_by AS "startedBy"`,
      [orderId, itemId, isReceived],
    )
    const item = result.rows[0]
    if (!item) {
      return {}
    }

    if (isReceived) {
      await client.query(
        `DELETE FROM notifications
         WHERE order_id = $1 AND cart_item_id = $2 AND kind IN ('missing', 'not_received')`,
        [orderId, itemId],
      )
    } else if (item.userId !== item.startedBy) {
      await client.query(
        `INSERT INTO notifications (user_id, order_id, kind, cart_item_id)
         VALUES ($1, $2, 'not_received', $3)`,
        [item.userId, orderId, itemId],
      )
    }
    return {}
  })
}
