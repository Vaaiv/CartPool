import { useState } from 'react'
import WalmartWarning from './orders/WalmartWarning.jsx'
import { useSendToWalmart } from '../hooks/useSendToWalmart.js'
import { getWaitingFor } from '../utils/orderPeople.js'

// The "Order now" button and the messages under it.
function SendToWalmart({ groupId, order, isDisabled, onChange }) {
  const [isWarningOpen, setIsWarningOpen] = useState(false)
  const { isBusy, errorMessage, send } = useSendToWalmart(groupId, order.id, onChange)

  // Only the person who started the cart gets the button. The server checks this too.
  if (!order.isStarter) {
    return (
      <p className="mt-4 rounded-lg bg-mint p-3 wrap-anywhere">
        {order.isSent
          ? `${order.startedBy} is checking the items at Walmart.`
          : `${order.startedBy} started this cart, so only ${order.startedBy} can order it.`}
      </p>
    )
  }

  // After sending, the checklist at the top of the page takes over.
  if (order.isSent) {
    return null
  }

  function handleContinue() {
    setIsWarningOpen(false)
    send()
  }

  return (
    <>
      <button
        type="button"
        disabled={isDisabled || isBusy}
        onClick={() => setIsWarningOpen(true)}
        className="button button-main mt-4 w-full py-3"
      >
        Order now
      </button>

      <p className="mt-2 text-sm text-muted">
        {isDisabled
          ? 'You can order when the cart reaches $35.'
          : 'This opens Walmart. You pay there, not here.'}
      </p>
      <p role="status" className="mt-2 font-semibold text-red-700 empty:hidden">
        {errorMessage}
      </p>

      {isWarningOpen && (
        <WalmartWarning
          waitingFor={getWaitingFor(order)}
          onContinue={handleContinue}
          onClose={() => setIsWarningOpen(false)}
        />
      )}
    </>
  )
}

export default SendToWalmart
