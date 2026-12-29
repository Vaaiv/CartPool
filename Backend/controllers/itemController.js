import {
  addItem,
  decreaseItem,
  increaseItem,
  removeItem,
} from '../services/itemService.js'
import { takeUnsentItems } from '../services/sendService.js'
import { isId } from '../utils/isId.js'

const MAX_NAME_LENGTH = 500
const MAX_PRICE_CENTS = 1000000 // $10,000

// requireUser and requireOpenOrder run before all of these,
// so req.user and req.order are always filled in.

// Returns a clean product, or null if something is wrong with it.
function readProduct(body) {
  const { walmartId, name, size, priceCents } = body ?? {}
  const isValid =
    typeof walmartId === 'string' &&
    /^\d{1,20}$/.test(walmartId) &&
    typeof name === 'string' &&
    name.trim() !== '' &&
    typeof size === 'string' &&
    Number.isInteger(priceCents) &&
    priceCents > 0 &&
    priceCents <= MAX_PRICE_CENTS

  if (!isValid) {
    return null
  }
  return {
    walmartId,
    name: name.trim().slice(0, MAX_NAME_LENGTH),
    size: size.slice(0, MAX_NAME_LENGTH),
    priceCents,
  }
}

// Handles POST /api/groups/:groupId/orders/:orderId/items
export async function postItem(req, res) {
  const product = readProduct(req.body)
  if (!product) {
    return res.status(400).json({ error: 'This product could not be added.' })
  }

  await addItem(req.order.id, req.user.id, product)
  res.status(204).end()
}

// Handles PATCH /api/groups/:groupId/orders/:orderId/items/:itemId
// change is 1 for the + button and -1 for the - button.
export async function patchItem(req, res) {
  const { itemId } = req.params
  const change = req.body?.change
  if (!isId(itemId) || (change !== 1 && change !== -1)) {
    return res.status(400).json({ error: 'The request could not be read.' })
  }

  if (change === 1) {
    await increaseItem(itemId, req.order.id, req.user.id)
  } else {
    await decreaseItem(itemId, req.order.id, req.user.id)
  }
  res.status(204).end()
}

// Handles DELETE /api/groups/:groupId/orders/:orderId/items/:itemId
export async function deleteItem(req, res) {
  if (!isId(req.params.itemId)) {
    return res.status(400).json({ error: 'The request could not be read.' })
  }

  await removeItem(req.params.itemId, req.order.id, req.user.id)
  res.status(204).end()
}

// Handles POST /api/groups/:groupId/orders/:orderId/send
// Only the person who started the order can send it to Walmart.
export async function postSend(req, res) {
  if (!req.order.canSend) {
    return res
      .status(403)
      .json({ error: `Only ${req.order.startedBy} can place this order.` })
  }

  const sendAll = req.body?.sendAll === true
  const items = await takeUnsentItems(req.order.id, sendAll)
  res.json({ items })
}
