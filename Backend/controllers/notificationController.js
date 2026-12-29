import { findNotifications, markAsRead } from '../services/notificationService.js'

// The biggest number the database's id column can hold.
const MAX_ID = 2147483647

// Handles GET /api/notifications
export async function getNotifications(req, res) {
  res.json({ notifications: await findNotifications(req.user.id) })
}

// Handles POST /api/notifications/read
export async function postRead(req, res) {
  const lastId = req.body?.lastId
  if (!Number.isInteger(lastId) || lastId < 1 || lastId > MAX_ID) {
    return res.status(400).json({ error: 'The request could not be read.' })
  }

  await markAsRead(req.user.id, lastId)
  res.status(204).end()
}
