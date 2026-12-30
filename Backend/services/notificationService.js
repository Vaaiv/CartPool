import pool from '../db/pool.js'

const MAX_NOTIFICATIONS = 20

// The newest notifications of this user, newest first.
export async function findNotifications(userId) {
  const result = await pool.query(
    `SELECT notifications.id, notifications.kind, notifications.created_at AS "createdAt",
       notifications.read_at IS NOT NULL AS "isRead",
       orders.name AS "orderName", users.display_name AS "startedBy",
       groups.id AS "groupId", groups.name AS "groupName"
     FROM notifications
     JOIN orders ON orders.id = notifications.order_id
     JOIN users ON users.id = orders.started_by
     JOIN groups ON groups.id = orders.group_id
     WHERE notifications.user_id = $1
     ORDER BY notifications.id DESC
     LIMIT $2`,
    [userId, MAX_NOTIFICATIONS],
  )
  return result.rows
}

// Marks everything up to lastId as read. A notification that arrived
// after the user looked has a higher id, so it stays unread.
export async function markAsRead(userId, lastId) {
  await pool.query(
    `UPDATE notifications SET read_at = now()
     WHERE user_id = $1 AND id <= $2 AND read_at IS NULL`,
    [userId, lastId],
  )
}
