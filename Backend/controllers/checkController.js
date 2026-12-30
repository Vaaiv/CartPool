import {
  askForTime,
  finishOrder,
  giveTime,
  markFound,
  markMissing,
  sendNewItems,
  setReceived,
} from '../services/checkService.js'
import { findOrder } from '../services/orderService.js'
import { isId } from '../utils/isId.js'

const DEADLINE_MINUTES = [10, 15]
const EXTRA_MINUTES = 10
const MAX_ITEMS = 200
const BAD_REQUEST = 'The request could not be read.'

// requireUser and requireOpenOrder run before all of these,
// so req.user and req.order are always filled in.

// Only the person who started the order may do most of these.
export function requireStarter(req, res, next) {
  if (!req.order.isStarter) {
    return res.status(403).json({ error: `Only ${req.order.startedBy} can do this.` })
  }
  next()
}

function sendAnswer(res, { problem, ...answer }) {
  if (problem) {
    return res.status(409).json({ error: problem })
  }
  res.json(answer)
}

// Handles POST .../send
export async function postSend(req, res) {
  sendAnswer(res, await sendNewItems(req.order.id))
}

// Handles POST .../missing with { itemIds: [3, 7], minutes: 10 }
export async function postMissing(req, res) {
  const { itemIds, minutes } = req.body ?? {}
  const isValid =
    Array.isArray(itemIds) &&
    itemIds.length > 0 &&
    itemIds.length <= MAX_ITEMS &&
    itemIds.every((id) => Number.isInteger(id) && isId(String(id))) &&
    DEADLINE_MINUTES.includes(minutes)
  if (!isValid) {
    return res.status(400).json({ error: BAD_REQUEST })
  }

  sendAnswer(res, await markMissing(req.order.id, itemIds, minutes))
}

// Handles POST .../items/:itemId/found
export async function postFound(req, res) {
  if (!isId(req.params.itemId)) {
    return res.status(400).json({ error: BAD_REQUEST })
  }
  sendAnswer(res, await markFound(req.order.id, req.params.itemId))
}

// Handles POST .../ask-time. This one is for the people with a missing item.
export async function postAskTime(req, res) {
  sendAnswer(res, await askForTime(req.order.id, req.user.id))
}

// Handles POST .../give-time
export async function postGiveTime(req, res) {
  sendAnswer(res, await giveTime(req.order.id, EXTRA_MINUTES))
}

// Handles POST .../finish
export async function postFinish(req, res) {
  sendAnswer(res, await finishOrder(req.order.id))
}

// Handles POST .../items/:itemId/received with { isReceived: false }
// The bill uses this after the order is closed, so requireOpenOrder doesn't run here.
export async function postReceived(req, res) {
  const { groupId, orderId, itemId } = req.params
  const isReceived = req.body?.isReceived
  if (![groupId, orderId, itemId].every(isId) || typeof isReceived !== 'boolean') {
    return res.status(400).json({ error: BAD_REQUEST })
  }

  const order = await findOrder(groupId, orderId, req.user.id)
  if (!order || !order.isClosed) {
    return res.status(404).json({ error: 'This cart was not ordered yet.' })
  }
  if (!order.isStarter) {
    return res.status(403).json({ error: `Only ${order.startedBy} can do this.` })
  }
  sendAnswer(res, await setReceived(orderId, itemId, isReceived))
}
