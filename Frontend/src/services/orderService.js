import { postJson } from './api.js'

// Starts an order and notifies everyone else in the cart.
export async function startOrder(groupId, name) {
  await postJson('/api/groups/' + groupId + '/orders', { name })
}

export async function finishOrder(groupId, orderId) {
  await postJson('/api/groups/' + groupId + '/orders/finish', { orderId })
}
