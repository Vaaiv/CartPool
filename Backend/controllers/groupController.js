import { createLimiter } from '../services/attemptLimiter.js'
import {
  CODE_LENGTH,
  MAX_MEMBERS,
  createGroup,
  findGroup,
  findGroups,
  joinGroup,
} from '../services/groupService.js'
import { findItems } from '../services/itemService.js'
import { findOpenOrder, findPastOrders } from '../services/orderService.js'
import { isId } from '../utils/isId.js'

const MAX_NAME_LENGTH = 50

// Walmart store numbers are 1 to 5 digits, like 2627.
const STORE_ID_PATTERN = /^\d{1,5}$/

// 20 codes per user, then wait up to 15 minutes.
const joinLimiter = createLimiter(20, 15)

// requireUser runs before all of these, so req.user is always filled in.

// Handles GET /api/groups
export async function getGroups(req, res) {
  const groups = await findGroups(req.user.id)
  // The carts page also shows which groups have an active cart right now.
  // One small query per group is fine, because people are only in a few groups.
  for (const group of groups) {
    group.order = await findOpenOrder(group.id, req.user.id)
  }
  res.json({ groups })
}

// Handles POST /api/groups
export async function postGroup(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  if (name === '' || name.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ error: 'Cart name must be 1 to 50 characters.' })
  }

  const storeId = typeof req.body?.storeId === 'string' ? req.body.storeId.trim() : ''
  if (!STORE_ID_PATTERN.test(storeId)) {
    return res.status(400).json({ error: 'A store number has 1 to 5 digits, like 2627.' })
  }

  const group = await createGroup(name, storeId, req.user.id)
  if (!group) {
    return res.status(409).json({
      error: 'You already have a cart with this name and store. Open it under "Your carts".',
    })
  }
  res.status(201).json({ group })
}

// Handles POST /api/groups/join
export async function postJoin(req, res) {
  const inviteCode =
    typeof req.body?.inviteCode === 'string' ? req.body.inviteCode.trim().toUpperCase() : ''
  if (inviteCode.length !== CODE_LENGTH) {
    return res.status(400).json({ error: 'An invite code has 6 letters and numbers.' })
  }

  // Never cleared after a success. Otherwise someone could use their own code
  // to reset the count and keep guessing other codes.
  if (!joinLimiter.allow(req.user.id)) {
    return res
      .status(429)
      .json({ error: 'Too many attempts. Please try again in 15 minutes.' })
  }

  const { group, isFull, isAlreadyMember } = await joinGroup(inviteCode, req.user.id)
  if (!group) {
    return res.status(404).json({ error: 'No cart has this code. Please check it.' })
  }
  if (isAlreadyMember) {
    return res.status(409).json({
      error: `You are already in this cart. Open "${group.name}" under "Your carts".`,
    })
  }
  if (isFull) {
    return res
      .status(409)
      .json({ error: `This cart is full. It can have up to ${MAX_MEMBERS} people.` })
  }
  res.json({ group })
}

// Handles GET /api/groups/:groupId
export async function getGroup(req, res) {
  const { groupId } = req.params
  const group = isId(groupId) ? await findGroup(groupId, req.user.id) : null

  // The same answer for "doesn't exist" and "not yours", so nobody can find out
  // which groups exist.
  if (!group) {
    return res.status(404).json({ error: "This cart doesn't exist, or you are not in it." })
  }

  // order is null when no order is open.
  const order = await findOpenOrder(groupId, req.user.id)
  if (order) {
    order.items = await findItems(order.id, req.user.id)
  }

  const pastOrders = await findPastOrders(groupId, req.user.id)
  res.json({ group: { ...group, order, pastOrders } })
}
