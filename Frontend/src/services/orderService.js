import { postJson } from './api.js'

// Starts an order and notifies everyone else in the cart.
export async function startOrder(groupId, name) {
  await postJson('/api/groups/' + groupId + '/orders', { name })
}

// Removes everyone's items and notifies them.
export async function cancelOrder(groupId, orderId) {
  await postJson('/api/groups/' + groupId + '/orders/' + orderId + '/cancel', {})
}
