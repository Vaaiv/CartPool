import { useState } from 'react'

// The top of the active cart. order.isStarter comes from the server.
function OrderBanner({ order, onCancel }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)

  async function handleCancel() {
    const isSure = window.confirm(
      'Cancel "' + order.name + '"? Everyone\'s items will be removed and your roommates will be notified.',
    )
    if (!isSure) {
      return
    }

    setErrorMessage('')
    setIsCancelling(true)
    try {
      await onCancel()
    } catch (error) {
      setErrorMessage(error.message)
      setIsCancelling(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-mint p-5 sm:p-6">
      <div className="min-w-0">
        <p className="font-semibold text-brand">Active cart</p>
        <h2 className="mt-1 text-2xl leading-tight font-bold tracking-tight wrap-anywhere">{order.name}</h2>
        <p className="mt-1">
          {order.isStarter ? 'You' : order.startedBy} started this cart.{' '}
          {order.isSent ? 'It is being ordered on Walmart now.' : 'Everyone can add items.'}
        </p>
        {errorMessage !== '' && (
          <p role="alert" className="font-semibold text-red-800">
            {errorMessage}
          </p>
        )}
      </div>
      {order.isStarter && (
        <button
          type="button"
          disabled={isCancelling}
          onClick={handleCancel}
          className="button button-quiet disabled:opacity-60"
        >
          {isCancelling ? 'Please wait...' : 'Cancel cart'}
        </button>
      )}
    </div>
  )
}

export default OrderBanner
