import { getJson, postJson } from './api.js'

export async function getNotifications() {
  const result = await getJson('/api/notifications')
  return result.notifications
}

// Marks this notification and all older ones as read.
export async function markAsRead(lastId) {
  await postJson('/api/notifications/read', { lastId })
}
