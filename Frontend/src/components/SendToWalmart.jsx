import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { takeUnsentItems } from '../services/itemService.js'
import { buildWalmartLink } from '../services/walmartLink.js'

// The "Order now" button and the messages under it.
function SendToWalmart({ groupId, order, isDisabled }) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const navigate = useNavigate()

  const billAddress = 'orders/' + order.id + '/bill'

  async function handleSend(sendAll) {
    // Open the tab during the click itself. After waiting for the server,
    // the browser would block it as a pop-up.
    const newTab = window.open('', '_blank')
    if (!newTab) {
      setMessage('Your browser blocked the new tab. Allow pop-ups and try again.')
      return
    }

    setIsSending(true)
    setMessage('')
    try {
      const items = await takeUnsentItems(groupId, order.id, sendAll)
      newTab.location.href = buildWalmartLink(items)
      navigate(billAddress)
    } catch (error) {
      newTab.close()
      setMessage(error.message)
      setIsSending(false)
    }
  }

  // Only the person who started the order gets the button. The server checks this too.
  if (!order.canSend) {
    return (
      <p className="mt-4 bg-basket p-3 wrap-anywhere">
        {order.wasSent ? (
          <>
            {order.startedBy} sent this order to Walmart.{' '}
            <Link to={billAddress} className="font-semibold underline">
              See the bill
            </Link>
          </>
        ) : (
          <>{order.startedBy} started this order, so only {order.startedBy} can place it.</>
        )}
      </p>
    )
  }

  return (
    <>
      <button
        type="button"
        disabled={isDisabled || isSending}
        onClick={() => handleSend(false)}
        className="pill pill-on-light mt-4 w-full bg-basket px-8 py-4 text-lg hover:bg-ink hover:text-white disabled:bg-gray-200 disabled:text-gray-600"
      >
        Order now
      </button>

      {isDisabled && (
        <p className="mt-2 text-sm">You can order when the cart reaches $35.</p>
      )}

      {order.wasSent && (
        <p className="mt-2 text-sm">
          You already sent items to Walmart, so only new ones are added.{' '}
          <button
            type="button"
            disabled={isDisabled || isSending}
            onClick={() => handleSend(true)}
            className="underline disabled:opacity-50"
          >
            Send everything again
          </button>
        </p>
      )}
      <p role="status" className="mt-2 font-semibold text-red-700 empty:hidden">
        {message}
      </p>
    </>
  )
}

export default SendToWalmart
