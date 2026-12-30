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
    <div className="flex flex-wrap items-center justify-between gap-4 bg-basket p-5 text-ink sm:p-6">
      <div className="min-w-0">
        <p className="font-semibold">Active cart</p>
        <h2 className="font-display text-4xl leading-[1.05] wrap-anywhere">{order.name}</h2>
        <p className="mt-1">
          {order.isStarter ? 'You' : order.startedBy} started this cart. Everyone can add items.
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
          className="pill pill-on-light border-2 border-ink px-6 py-3 hover:bg-ink hover:text-white disabled:opacity-60"
        >
          {isCancelling ? 'Please wait...' : 'Cancel cart'}
        </button>
      )}
    </div>
  )
}

export default OrderBanner
