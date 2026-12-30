import { Link } from 'react-router'
import { formatPrice } from '../../utils/formatPrice.js'

// Every cart that was ordered and has its tax, newest first. Each one opens its bill.
function PastCarts({ orders }) {
  if (orders.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="past-carts" className="mt-12">
      <h2 id="past-carts" className="text-2xl font-bold tracking-tight">
        Past carts
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              to={'orders/' + order.id + '/bill'}
              className="card flex h-full flex-col p-5 hover:border-brand"
            >
              <span className="text-lg leading-snug font-bold wrap-anywhere">{order.name}</span>
              <span className="mt-1 text-muted wrap-anywhere">
                Ordered by {order.startedBy} on {new Date(order.orderedAt).toLocaleDateString()}
              </span>
              <span className="mt-auto flex items-end justify-between gap-4 pt-4">
                <span>
                  {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}, with tax
                </span>
                <span className="text-xl font-bold tabular-nums">
                  {formatPrice(order.totalCents + order.taxCents)}
                </span>
              </span>
              <span className="mt-2 font-semibold text-brand underline">See the bill</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PastCarts
