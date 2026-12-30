import { Link } from 'react-router'
import { joinNames } from '../../utils/joinNames.js'
import { getWaitingFor, isLeftOut } from '../../utils/orderPeople.js'

// One sentence about what this cart is waiting for.
function getStatus(order) {
  const me = order.people.find((person) => person.isMe)
  if (isLeftOut(me, order)) {
    return 'You are not in this order.'
  }
  if (order.isSent) {
    return order.isStarter
      ? 'You are checking the items at Walmart.'
      : `${order.startedBy} is checking the items at Walmart.`
  }

  const names = joinNames(getWaitingFor(order).map((person) => person.name))
  if (order.isStarter) {
    return names === ''
      ? 'Everyone else is done adding. You can order.'
      : `Waiting for ${names} to finish adding.`
  }
  if (!me.hasItems) {
    return 'Add your items, or open the cart and press "Nothing for me, thanks".'
  }
  if (!me.isDone) {
    return `Press "I'm done adding" when you are finished, so ${order.startedBy} can order.`
  }
  return names === ''
    ? `Everyone is done. ${order.startedBy} can order now.`
    : `You are done. Waiting for ${names} to finish adding.`
}

// At the top of the carts page, so you find an active cart again
// after leaving the site for a while.
function ActiveCarts({ groups }) {
  const activeGroups = groups.filter((group) => group.order)
  if (activeGroups.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="active-now" className="mx-auto mb-10 max-w-6xl">
      <h2 id="active-now" className="text-3xl font-bold tracking-tight">
        Active now
      </h2>
      <ul className="mt-4 grid gap-3">
        {activeGroups.map((group) => (
          <li
            key={group.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-mint p-5 sm:p-6"
          >
            <div className="min-w-0">
              <h3 className="text-xl leading-tight font-bold wrap-anywhere">{group.order.name}</h3>
              <p className="text-muted wrap-anywhere">In {group.name}</p>
              <p className="mt-2 wrap-anywhere">{getStatus(group.order)}</p>
            </div>
            <Link to={'/carts/' + group.id} className="button button-main">
              Open cart
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ActiveCarts
