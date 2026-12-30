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
    <section className="flex flex-wrap items-center justify-between gap-4 bg-basket p-5 text-ink sm:p-6">
      <div className="min-w-0">
        <h2 className="font-display text-4xl leading-[1.05] wrap-anywhere">{order.name}</h2>
        <p className="mt-1">{order.startedBy} started this order. Add your items!</p>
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
          className="pill pill-on-light bg-ink px-6 py-3 text-white hover:bg-brand"
        >
          Finish order
        </button>
      )}
    </section>
  )
}

export default OrderBanner
