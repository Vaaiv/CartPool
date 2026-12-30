import { findOpenOrder } from '../services/orderService.js'
import { isId } from '../utils/isId.js'

// Put this in front of any route that changes an open order.
// It also checks that the user is a member of the group.
// The route can then read req.order.
export async function requireOpenOrder(req, res, next) {
  const { groupId, orderId } = req.params
  const order = isId(groupId) ? await findOpenOrder(groupId, req.user.id) : null

  if (!order || String(order.id) !== orderId) {
    return res.status(404).json({ error: 'This cart was already ordered or cancelled.' })
  }

  req.order = order
  next()
}
