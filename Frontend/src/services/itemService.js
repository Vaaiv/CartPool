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

// Places the order, which closes it for everyone.
// Returns the items to put in this user's Walmart cart.
export async function placeOrder(groupId, orderId) {
  const result = await postJson(getOrderUrl(groupId, orderId) + '/send', {})
  return result.items
}
