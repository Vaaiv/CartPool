import { markDone, markNotDone } from '../services/doneService.js'
import { findStoreId } from '../services/groupService.js'
import { findItems } from '../services/itemService.js'
import { cancelOrder, findOrder, saveTax, startOrder } from '../services/orderService.js'
import { isId } from '../utils/isId.js'

const MAX_NAME_LENGTH = 50

// $9,999.99 in cents.
const MAX_TAX_CENTS = 999999
const NOT_FOUND = "This cart doesn't exist, or you are not in it."

// requireUser runs before these, so req.user is always filled in.

// Handles POST /api/groups/:groupId/orders
export async function postOrder(req, res) {
  const { groupId } = req.params
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  if (name === '' || name.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ error: 'Order name must be 1 to 50 characters.' })
  }

  // Only members get a store back, so this also checks that the user is one.
  if (!isId(groupId) || !(await findStoreId(groupId, req.user.id))) {
    return res.status(404).json({ error: NOT_FOUND })
  }

  const order = await startOrder(groupId, name, req.user.id)
  if (!order) {
    return res.status(409).json({ error: 'An order is already open. It has to be ordered or cancelled first.' })
  }
  res.status(201).json({ order })
}

// Handles GET /api/groups/:groupId/orders/:orderId
export async function getOrder(req, res) {
  const { groupId, orderId } = req.params
  const order =
    isId(groupId) && isId(orderId) ? await findOrder(groupId, orderId, req.user.id) : null
  if (!order) {
    return res.status(404).json({ error: "This order doesn't exist, or it is not yours." })
  }

  const items = await findItems(order.id, req.user.id)
  res.json({ order: { ...order, items } })
}

// Handles POST /api/groups/:groupId/orders/:orderId/cancel
// requireOpenOrder runs first, so req.order is always filled in.
export async function postCancelOrder(req, res) {
  if (!req.order.isStarter) {
    return res
      .status(403)
      .json({ error: `Only ${req.order.startedBy} can cancel this cart.` })
  }

  const isCancelled = await cancelOrder(req.order.id, req.user.id)
  if (!isCancelled) {
    return res.status(409).json({ error: 'This cart was already ordered or cancelled.' })
  }
  res.status(204).end()
}

// Handles POST /api/groups/:groupId/orders/:orderId/done with { isDone: true }
// Everyone says this for themselves. requireOpenOrder runs first.
export async function postDone(req, res) {
  const isDone = req.body?.isDone
  if (typeof isDone !== 'boolean') {
    return res.status(400).json({ error: 'The request could not be read.' })
  }

  if (!isDone) {
    await markNotDone(req.order.id, req.user.id)
  } else if (!(await markDone(req.order.id, req.user.id))) {
    return res.status(409).json({ error: 'This cart was already ordered or cancelled.' })
  }
  res.status(204).end()
}

// Handles POST /api/groups/:groupId/orders/:orderId/tax with { taxCents: 320 }
// This happens after ordering, so requireOpenOrder doesn't run here.
export async function postTax(req, res) {
  const { groupId, orderId } = req.params
  const taxCents = req.body?.taxCents
  if (!Number.isInteger(taxCents) || taxCents < 0 || taxCents > MAX_TAX_CENTS) {
    return res.status(400).json({ error: 'Enter the tax as a number, like 2.50' })
  }

  const order =
    isId(groupId) && isId(orderId) ? await findOrder(groupId, orderId, req.user.id) : null
  if (!order) {
    return res.status(404).json({ error: "This order doesn't exist, or it is not yours." })
  }
  if (!order.isStarter) {
    return res.status(403).json({ error: `Only ${order.startedBy} can add the tax.` })
  }
  if (!(await saveTax(order.id, taxCents))) {
    return res.status(409).json({ error: 'This cart was not ordered yet.' })
  }
  res.status(204).end()
}
