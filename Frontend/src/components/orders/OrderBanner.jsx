import { useState } from 'react'

// Shows which order is open. order.canFinish comes from the server.
function OrderBanner({ order, onFinish }) {
  const [errorMessage, setErrorMessage] = useState('')

  async function handleFinish() {
    const isSure = window.confirm(
      'Finish "' + order.name + '" for everyone? Do this after the order is placed on Walmart.',
    )
    if (!isSure) {
      return
    }

    setErrorMessage('')
    try {
      await onFinish()
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 bg-basket p-6 text-ink">
      <div className="min-w-0">
        <h2 className="font-display text-3xl wrap-anywhere">{order.name}</h2>
        <p>{order.startedBy} started this order. Add your items!</p>
        {errorMessage !== '' && (
          <p role="alert" className="font-semibold text-red-800">
            {errorMessage}
          </p>
        )}
      </div>
      {order.canFinish && (
        <button
          type="button"
          onClick={handleFinish}
          className="rounded-full bg-ink px-6 py-3 font-semibold text-white"
        >
          Finish order
        </button>
      )}
    </section>
  )
}

export default OrderBanner
