import { Link } from 'react-router'
import { formatPrice } from '../../utils/formatPrice.js'

// Every cart that was ordered, newest first. Each one opens its bill.
function PastCarts({ orders }) {
  if (orders.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="past-carts" className="mt-16">
      <h2 id="past-carts" className="font-display text-4xl leading-[1.05]">
        Past carts
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              to={'orders/' + order.id + '/bill'}
              className="flex h-full flex-col bg-white p-5 text-ink hover:bg-basket focus-visible:outline-4 focus-visible:outline-basket"
            >
              <span className="font-display text-2xl leading-[1.1] wrap-anywhere">{order.name}</span>
              <span className="mt-1 wrap-anywhere">
                Ordered by {order.startedBy} on {new Date(order.orderedAt).toLocaleDateString()}
              </span>
              <span className="mt-auto flex items-end justify-between gap-4 pt-4">
                <span>
                  {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}, before tax
                </span>
                <span className="font-display text-3xl tabular-nums">
                  {formatPrice(order.totalCents)}
                </span>
              </span>
              <span className="mt-2 font-semibold underline">See the bill</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PastCarts
