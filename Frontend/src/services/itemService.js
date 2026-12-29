import { deleteJson, patchJson, postJson } from './api.js'

function getOrderUrl(groupId, orderId) {
  return '/api/groups/' + groupId + '/orders/' + orderId
}

export async function addItem(groupId, orderId, product) {
  const { walmartId, name, size, priceCents } = product
  await postJson(getOrderUrl(groupId, orderId) + '/items', {
    walmartId,
    name,
    size,
    priceCents,
  })
}

// change is 1 for the + button and -1 for the - button.
export async function changeItem(groupId, orderId, itemId, change) {
  await patchJson(getOrderUrl(groupId, orderId) + '/items/' + itemId, { change })
}

export async function removeItem(groupId, orderId, itemId) {
  await deleteJson(getOrderUrl(groupId, orderId) + '/items/' + itemId)
}

// Returns what still has to go to this user's Walmart cart, and marks it as sent.
// With sendAll true we get everything again.
export async function takeUnsentItems(groupId, orderId, sendAll) {
  const result = await postJson(getOrderUrl(groupId, orderId) + '/send', { sendAll })
  return result.items
}
