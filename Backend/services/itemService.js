import pool from '../db/pool.js'

const MAX_QUANTITY = 99

// All items in one order. isMine tells the page which buttons to show.
export async function findItems(orderId, userId) {
  const result = await pool.query(
    `SELECT cart_items.id, cart_items.walmart_id AS "walmartId", cart_items.name,
       cart_items.size, cart_items.price_cents AS "priceCents", cart_items.quantity,
       users.id AS "userId", users.display_name AS "addedBy",
       (users.id = $2) AS "isMine"
     FROM cart_items
     JOIN users ON users.id = cart_items.user_id
     WHERE cart_items.order_id = $1
     ORDER BY cart_items.id`,
    [orderId, userId],
  )
  return result.rows
}

// Runs one change, but only while the order is open. Returns false if it is closed.
// FOR SHARE makes ordering and cancelling wait until the change is saved. Without it,
// an item could slip in right after the order was sent, and end up on the bill.
async function changeOpenOrder(orderId, runChange) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query(
      'SELECT id FROM orders WHERE id = $1 AND finished_at IS NULL FOR SHARE',
      [orderId],
    )
    const isOpen = result.rows.length > 0
    if (isOpen) {
      await runChange(client)
    }
    await client.query('COMMIT')
    return isOpen
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// Adds one of this product. If this user already has it, the quantity goes up.
// The database does this in one step, so two fast clicks both count.
export function addItem(orderId, userId, product) {
  return changeOpenOrder(orderId, (client) =>
    client.query(
      `INSERT INTO cart_items (order_id, user_id, walmart_id, name, size, price_cents)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (order_id, user_id, walmart_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + 1, $7),
         price_cents = EXCLUDED.price_cents`,
      [
        orderId,
        userId,
        product.walmartId,
        product.name,
        product.size,
        product.priceCents,
        MAX_QUANTITY,
      ],
    ),
  )
}

// Every query below has "user_id = ..." in it, so nobody can change
// a roommate's item, even by sending a request by hand.

export function increaseItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, (client) =>
    client.query(
      `UPDATE cart_items SET quantity = LEAST(quantity + 1, $4)
       WHERE id = $1 AND order_id = $2 AND user_id = $3`,
      [itemId, orderId, userId, MAX_QUANTITY],
    ),
  )
}

// Lowers the quantity by one. The last one removes the item.
export function decreaseItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, async (client) => {
    const result = await client.query(
      `UPDATE cart_items SET quantity = quantity - 1
       WHERE id = $1 AND order_id = $2 AND user_id = $3 AND quantity > 1`,
      [itemId, orderId, userId],
    )
    if (result.rowCount === 0) {
      await deleteRow(client, itemId, orderId, userId)
    }
  })
}

export function removeItem(itemId, orderId, userId) {
  return changeOpenOrder(orderId, (client) => deleteRow(client, itemId, orderId, userId))
}

function deleteRow(client, itemId, orderId, userId) {
  return client.query(
    'DELETE FROM cart_items WHERE id = $1 AND order_id = $2 AND user_id = $3',
    [itemId, orderId, userId],
  )
}
