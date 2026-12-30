import { postJson } from './api.js'

// Everything between "Order now" and "I placed the order".

function getOrderUrl(groupId, orderId) {
  return '/api/groups/' + groupId + '/orders/' + orderId
}

// Returns only the items that are not in the Walmart cart yet.
export async function sendNewItems(groupId, orderId) {
  const result = await postJson(getOrderUrl(groupId, orderId) + '/send', {})
  return result.items
}

// Notifies the people who added these items, and starts their time.
export async function markMissing(groupId, orderId, itemIds, minutes) {
  await postJson(getOrderUrl(groupId, orderId) + '/missing', { itemIds, minutes })
}

export async function markFound(groupId, orderId, itemId) {
  await postJson(getOrderUrl(groupId, orderId) + '/items/' + itemId + '/found', {})
}

export async function askForTime(groupId, orderId) {
  await postJson(getOrderUrl(groupId, orderId) + '/ask-time', {})
}

export async function giveTime(groupId, orderId) {
  await postJson(getOrderUrl(groupId, orderId) + '/give-time', {})
}

export async function finishOrder(groupId, orderId) {
  await postJson(getOrderUrl(groupId, orderId) + '/finish', {})
}

// On the bill, after ordering. The person who added the item is notified.
export async function setReceived(groupId, orderId, itemId, isReceived) {
  await postJson(getOrderUrl(groupId, orderId) + '/items/' + itemId + '/received', { isReceived })
}
