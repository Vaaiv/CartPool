import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAction } from '../hooks/useAction.js'
import { getNotifications, markAsRead } from '../services/notificationService.js'
import { setDone } from '../services/orderService.js'

const CHECK_EVERY_MS = 10 * 1000

// "absolute" lets the box float over the page instead of pushing it down.
// It hangs under the top bar. bg-white/80 is 80% solid, so the page shows through,
// and the blur keeps the text easy to read.
const FLOATING_BOX =
  'absolute top-full right-6 left-6 mt-2 overflow-hidden rounded-2xl border border-line bg-white/80 text-ink shadow-xl backdrop-blur-md sm:right-10 sm:left-auto sm:w-96'

function getMessage(notification) {
  const { kind, startedBy, orderName, groupName, fromUser, itemName, deadlineAt } = notification
  // Only the hour and minutes, like 5:42 PM. It is empty when nobody has to hurry anymore.
  const deadline = deadlineAt
    ? new Date(deadlineAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : ''

  if (kind === 'missing') {
    return (
      `Walmart does not have "${itemName}".` +
      (deadline && ` Add something else before ${deadline}, or ${startedBy} will order without it.`)
    )
  }
  if (kind === 'not_received') {
    return `"${itemName}" did not come with the order "${orderName}", so you don't pay for it.`
  }
  if (kind === 'all_done') {
    return `Everyone is done adding to "${orderName}". You can order now.`
  }
  if (kind === 'more_time') {
    return `${fromUser} asked for more time to replace an item in "${orderName}".`
  }
  if (kind === 'time_added') {
    return `${startedBy} gave you more time.` + (deadline && ` Add something else before ${deadline}.`)
  }
  // Only the person who started a cart can cancel it, so it's the same name.
  if (kind === 'cancelled') {
    return `${startedBy} cancelled "${orderName}" in ${groupName}. All its items were removed.`
  }
  return `${startedBy} started the order "${orderName}" in ${groupName}. Add your items!`
}

// The notification button in the top bar, its dropdown list, and a small
// floating message for the newest unread one.
function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const areaRef = useRef(null)
  const buttonRef = useRef(null)
  const skip = useAction()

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

  // While the list is open, a click outside it or the Escape key closes it.
  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handlePointerDown(event) {
      if (!areaRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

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

  // "Nothing for me, thanks": done without items means not in this order.
  function handleSkip(notification) {
    skip.run(async () => {
      await setDone(notification.groupId, notification.orderId, true)
      readAll()
      setNotifications((shown) =>
        shown.map((other) => (other.id === notification.id ? { ...other, canSkip: false } : other)),
      )
      // If the page behind this box shows the order, it loads it again.
      window.dispatchEvent(new Event('order-changed'))
    })
  }

  function handleOpenCart() {
    setIsOpen(false)
    readAll()
  }

  return (
    <div ref={areaRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="button relative border-white/60 px-4 py-1.5 hover:bg-white/15"
      >
        Notifications
        {unread.length > 0 && (
          <span className="absolute -top-2.5 -right-2 rounded-full bg-basket px-2 text-sm text-ink">{unread.length}</span>
        )}
      </button>

      {isOpen && (
        <div className={FLOATING_BOX}>
          {notifications.length === 0 && <p className="p-5">No notifications yet.</p>}
          <p role="alert" className="px-5 pt-4 font-semibold text-red-700 empty:hidden">
            {skip.errorMessage}
          </p>
          <ul className="max-h-[60svh] divide-y divide-ink/15 overflow-y-auto px-5 [scrollbar-color:#17231d66_transparent] [scrollbar-width:thin]">
            {notifications.map((notification) => (
              <li key={notification.id} className="py-4 wrap-anywhere">
                {getMessage(notification)}{' '}
                <Link
                  to={'/carts/' + notification.groupId}
                  onClick={handleOpenCart}
                  className="font-semibold text-brand underline"
                >
                  Open cart
                </Link>
                {notification.canSkip && (
                  <button
                    type="button"
                    disabled={skip.isBusy}
                    onClick={() => handleSkip(notification)}
                    className="ml-4 underline"
                  >
                    Nothing for me, thanks
                  </button>
                )}
                <span className="mt-1 block text-sm text-muted">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div role="status">
        {!isOpen && newestUnread && (
          <div className={FLOATING_BOX + ' p-5'}>
            <p className="wrap-anywhere">{getMessage(newestUnread)}</p>
            <p className="mt-2 font-semibold text-red-700 empty:hidden">{skip.errorMessage}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link
                to={'/carts/' + newestUnread.groupId}
                onClick={handleOpenCart}
                className="button button-main py-2"
              >
                Open cart
              </Link>
              {newestUnread.canSkip && (
                <button
                  type="button"
                  disabled={skip.isBusy}
                  onClick={() => handleSkip(newestUnread)}
                  className="py-2 underline"
                >
                  Nothing for me, thanks
                </button>
              )}
              <button type="button" onClick={readAll} className="py-2 underline">
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Notifications
