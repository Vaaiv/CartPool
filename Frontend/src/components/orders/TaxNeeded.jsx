import { Link } from 'react-router'

// Orders that were placed on Walmart, but the bill has no tax yet.
// They move to the past carts when the starter saves the tax.
function TaxNeeded({ orders }) {
  if (orders.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="tax-needed" className="mt-8">
      <h2 id="tax-needed" className="text-2xl font-bold tracking-tight">
        Waiting for the tax
      </h2>
      <ul className="mt-4 grid gap-3">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-basket/30 p-5 sm:p-6"
          >
            <div className="min-w-0">
              <h3 className="text-xl leading-tight font-bold wrap-anywhere">{order.name}</h3>
              <p className="mt-1 wrap-anywhere">
                {order.isStarter
                  ? 'You placed this order. Add the tax from your Walmart receipt, so everyone knows what they owe.'
                  : `${order.startedBy} placed this order and still has to add the tax.`}
              </p>
            </div>
            <Link
              to={'orders/' + order.id + '/bill'}
              className={'button ' + (order.isStarter ? 'button-main' : 'button-quiet')}
            >
              {order.isStarter ? 'Add the tax' : 'See the bill'}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default TaxNeeded
