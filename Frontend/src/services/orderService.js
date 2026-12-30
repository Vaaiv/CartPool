import { postJson } from './api.js'

// Starts an order and notifies everyone else in the cart.
export async function startOrder(groupId, name) {
  await postJson('/api/groups/' + groupId + '/orders', { name })
}

// Removes everyone's items and notifies them.
export async function cancelOrder(groupId, orderId) {
  await postJson('/api/groups/' + groupId + '/orders/' + orderId + '/cancel', {})
}

// Tells everyone that this user is done adding items, or is adding again.
export async function setDone(groupId, orderId, isDone) {
  await postJson('/api/groups/' + groupId + '/orders/' + orderId + '/done', { isDone })
}

// Saves the bill for everyone. Then the order moves to the past carts.
// prices has only the changed ones, like [{ itemId: 7, cents: 499 }].
export async function saveBill(groupId, orderId, taxCents, prices) {
  await postJson('/api/groups/' + groupId + '/orders/' + orderId + '/bill', { taxCents, prices })
}
