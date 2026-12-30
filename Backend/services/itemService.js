import { inTransaction } from '../db/inTransaction.js'
import pool from '../db/pool.js'
import { clearDone } from './doneService.js'

const MAX_QUANTITY = 99

// All items in one order. isMine tells the page which buttons to show.
export async function findItems(orderId, userId) {
  const result = await pool.query(
    `SELECT cart_items.id, cart_items.walmart_id AS "walmartId", cart_items.name,
       cart_items.size, cart_items.price_cents AS "priceCents", cart_items.quantity,
       users.id AS "userId", users.display_name AS "addedBy",
       (users.id = $2) AS "isMine",
       cart_items.sent_quantity AS "sentQuantity",
       cart_items.final_cents AS "finalCents",
       (cart_items.missing_at IS NOT NULL) AS "isMissing"
     FROM cart_items
     JOIN users ON users.id = cart_items.user_id
     WHERE cart_items.order_id = $1
     ORDER BY cart_items.id`,
    [orderId, userId],
  )
  return result.rows
}

const CLOSED = 'This cart was already ordered or cancelled.'
const TIME_IS_UP = 'This cart is being ordered, so nothing can be added right now.'
const ALREADY_SENT = 'This item is already in the Walmart cart, so it can not be removed here.'
const IS_MISSING = 'Walmart does not have this item. Please choose something else.'

// Every function below returns a message if the change is not allowed, or null.

// Runs one change, but only while the order is open.
// FOR SHARE makes ordering and cancelling wait until the change is saved. Without it,
// an item could slip in right after the order was sent, and end up on the bill.
function changeOpenOrder(orderId, userId, runChange) {
  return inTransaction(async (client) => {
    const result = await client.query(
      `SELECT (sent_at IS NULL OR started_by = $2 OR deadline_at > now()) IS TRUE AS "canAdd"
       FROM orders WHERE id = $1 AND finished_at IS NULL FOR SHARE`,
      [orderId, userId],
    )
    if (result.rows.length === 0) {
      return CLOSED
    }
    return runChange(client, result.rows[0].canAdd)
  })
}

// Adds one of this product. If this user already has it, the quantity goes up.
// The database does this in one step, so two fast clicks both count.
export function addItem(orderId, userId, product) {
  return changeOpenOrder(orderId, userId, async (client, canAdd) => {
    if (!canAdd) {
      return TIME_IS_UP
    }

    // The WHERE at the end leaves an item alone when it was marked as missing.
    const result = await client.query(
      `INSERT INTO cart_items (order_id, user_id, walmart_id, name, size, price_cents)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (order_id, user_id, walmart_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + 1, $7),
         price_cents = EXCLUDED.price_cents
       WHERE cart_items.missing_at IS NULL`,
      [
        orderId,
        userId,
        product.walmartId,
        product.name,
        product.size,
        product.priceCents,
        MAX_QUANTITY,
      ],
    )
    if (result.rowCount === 0) {
      return IS_MISSING
    }
    await clearDone(client, orderId, userId)
    return null
  })
}

// Every query below has "user_id = ..." in it, so nobody can change
// a roommate's item, even by sending a request by hand.

export function increaseItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, userId, async (client, canAdd) => {
    if (!canAdd) {
      return TIME_IS_UP
    }
    await client.query(
      `UPDATE cart_items SET quantity = LEAST(quantity + 1, $4)
       WHERE id = $1 AND order_id = $2 AND user_id = $3 AND missing_at IS NULL`,
      [itemId, orderId, userId, MAX_QUANTITY],
    )
    await clearDone(client, orderId, userId)
    return null
  })
}

// Lowers the quantity by one. The last one removes the item.
// What was already sent to Walmart can't be taken back here.
export function decreaseItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, userId, async (client) => {
    const result = await client.query(
      `UPDATE cart_items SET quantity = quantity - 1
       WHERE id = $1 AND order_id = $2 AND user_id = $3
         AND quantity > 1 AND quantity > sent_quantity`,
      [itemId, orderId, userId],
    )
    return result.rowCount === 0 ? deleteUnsent(client, itemId, orderId, userId) : null
  })
}

export function removeItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, userId, (client) =>
    deleteUnsent(client, itemId, orderId, userId),
  )
}

async function deleteUnsent(client, itemId, orderId, userId) {
  const result = await client.query(
    'SELECT sent_quantity FROM cart_items WHERE id = $1 AND order_id = $2 AND user_id = $3',
    [itemId, orderId, userId],
  )
  if (result.rows[0]?.sent_quantity > 0) {
    return ALREADY_SENT
  }
  await client.query('DELETE FROM cart_items WHERE id = $1 AND order_id = $2 AND user_id = $3', [
    itemId,
    orderId,
    userId,
  ])
  return null
}
