import { useState } from 'react'
import { useNavigate } from 'react-router'
import { placeOrder } from '../services/itemService.js'
import { buildWalmartLink } from '../services/walmartLink.js'

// The "Order now" button and the messages under it.
function SendToWalmart({ groupId, order, isDisabled }) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const navigate = useNavigate()

  async function handleSend() {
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
      const items = await placeOrder(groupId, order.id)
      newTab.location.href = buildWalmartLink(items)
      navigate('orders/' + order.id + '/bill')
    } catch (error) {
      newTab.close()
      setMessage(error.message)
      setIsSending(false)
    }
  }

  // Only the person who started the cart gets the button. The server checks this too.
  if (!order.isStarter) {
    return (
      <p className="mt-4 bg-basket p-3 wrap-anywhere">
        {order.startedBy} started this cart, so only {order.startedBy} can order it.
      </p>
    )
  }

  return (
    <>
      <button
        type="button"
        disabled={isDisabled || isSending}
        onClick={handleSend}
        className="pill pill-on-light mt-4 w-full bg-basket px-8 py-4 text-lg hover:bg-ink hover:text-white disabled:bg-gray-200 disabled:text-gray-600"
      >
        Order now
      </button>

      <p className="mt-2 text-sm">
        {isDisabled
          ? 'You can order when the cart reaches $35.'
          : 'This opens Walmart and closes the cart for everyone.'}
      </p>
      <p role="status" className="mt-2 font-semibold text-red-700 empty:hidden">
        {message}
      </p>
    </>
  )
}

export default SendToWalmart
