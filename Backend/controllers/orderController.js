import { findStoreId } from '../services/groupService.js'
import { findOpenOrder, finishOrder, startOrder } from '../services/orderService.js'
import { isGroupId } from '../utils/isGroupId.js'

const MAX_NAME_LENGTH = 50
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
  if (!isGroupId(groupId) || !(await findStoreId(groupId, req.user.id))) {
    return res.status(404).json({ error: NOT_FOUND })
  }

  const order = await startOrder(groupId, name, req.user.id)
  if (!order) {
    return res.status(409).json({ error: 'This cart already has an open order.' })
  }
  res.status(201).json({ order })
}

// Handles POST /api/groups/:groupId/orders/finish
export async function postFinishOrder(req, res) {
  const { groupId } = req.params
  const order = isGroupId(groupId) ? await findOpenOrder(groupId, req.user.id) : null

  // The browser says which order it means, so an old page can't finish a newer order.
  if (!order || order.id !== req.body?.orderId) {
    return res.status(404).json({ error: 'This order is not open anymore.' })
  }
  if (!order.canFinish) {
    return res
      .status(403)
      .json({ error: 'Only the person who started the order or the cart owner can finish it.' })
  }

  await finishOrder(order.id)
  res.status(204).end()
}
