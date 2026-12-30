import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getNotifications, markAsRead } from '../services/notificationService.js'

const CHECK_EVERY_MS = 10 * 1000

function getMessage(notification) {
  const { kind, startedBy, orderName, groupName } = notification
  // Only the person who started a cart can cancel it, so it's the same name.
  if (kind === 'cancelled') {
    return `${startedBy} cancelled "${orderName}" in ${groupName}. All its items were removed.`
  }
  return `${startedBy} started the order "${orderName}" in ${groupName}. Add your items!`
}

// The notification button in the top bar, its list, and a yellow strip
// for the newest unread one.
function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // Ask the server for news now, and then every 10 seconds.
  useEffect(() => {
    async function check() {
      try {
        setNotifications(await getNotifications())
      } catch {
        // Keep showing what we have. The next check may work again.
      }
    }

    check()
    const timer = setInterval(check, CHECK_EVERY_MS)
    // Stop asking when the user leaves the page.
    return () => clearInterval(timer)
  }, [])

  const unread = notifications.filter((notification) => !notification.isRead)
  const newestUnread = unread[0]

  async function readAll() {
    if (!newestUnread) {
      return
    }

    // Show it as read straight away, then tell the server.
    setNotifications(
      notifications.map((notification) => ({ ...notification, isRead: true })),
    )
    try {
      await markAsRead(newestUnread.id)
    } catch {
      // The next check brings the unread ones back.
    }
  }

  function handleToggle() {
    setIsOpen(!isOpen)
    readAll()
  }

  function handleOpenCart() {
    setIsOpen(false)
    readAll()
  }

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="rounded-full border-2 border-white px-4 py-1 font-semibold"
      >
        Notifications
        {unread.length > 0 && (
          <span className="ml-2 rounded-full bg-basket px-2 text-ink">{unread.length}</span>
        )}
      </button>

      {/* order-last and w-full put these on their own line under the bar. */}
      {isOpen && (
        <div className="order-last w-full bg-white p-4 text-ink">
          {notifications.length === 0 && <p>No notifications yet.</p>}
          <ul className="max-h-80 divide-y divide-gray-300 overflow-y-auto">
            {notifications.map((notification) => (
              <li key={notification.id} className="py-3 wrap-anywhere">
                {getMessage(notification)}{' '}
                <Link
                  to={'/carts/' + notification.groupId}
                  onClick={handleOpenCart}
                  className="font-semibold underline"
                >
                  Open cart
                </Link>
                <span className="block text-sm text-gray-600">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div role="status" className="order-last w-full empty:hidden">
        {!isOpen && newestUnread && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-basket p-4 text-ink">
            <p className="font-semibold wrap-anywhere">{getMessage(newestUnread)}</p>
            <Link
              to={'/carts/' + newestUnread.groupId}
              onClick={handleOpenCart}
              className="rounded-full bg-ink px-5 py-2 font-semibold text-white"
            >
              Open cart
            </Link>
            <button type="button" onClick={readAll} className="underline">
              Dismiss
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export default Notifications
