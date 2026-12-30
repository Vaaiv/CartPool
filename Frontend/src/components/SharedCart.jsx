import CartItem from './CartItem.jsx'
import PersonName from './PersonName.jsx'
import ProgressBar from './ProgressBar.jsx'
import SendToWalmart from './SendToWalmart.jsx'
import {
  CLOSE_TOTAL_CENTS,
  FREE_DELIVERY_CENTS,
  getTotalCents,
} from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

function SharedCart({ groupId, order, itemError, changeQuantity, removeFromCart, onChange }) {
  const cart = order.items
  const totalCents = getTotalCents(cart)
  const isCloseToMinimum =
    totalCents >= FREE_DELIVERY_CENTS && totalCents <= CLOSE_TOTAL_CENTS

  // A Set keeps each person only once. We use the id, because two roommates
  // can have the same name.
  const userIds = [...new Set(cart.map((item) => item.userId))]

  return (
    // On a big screen the cart stays in view while you scroll through products.
    // If it gets too long, only the items scroll, so the total and button stay visible.
    <section
      id="cart"
      aria-label="Shared cart"
      className="card scroll-mt-4 self-start p-5 sm:p-6 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100svh-3rem)] lg:flex-col"
    >
      <ProgressBar totalCents={totalCents} />

      {itemError !== '' && (
        <p role="alert" className="mt-4 font-semibold text-red-700">
          {itemError}
        </p>
      )}

      {cart.length === 0 && <p className="mt-6 text-muted">The cart is empty. Search for something and add it.</p>}

      <div className="lg:min-h-32 lg:overflow-y-auto">
        {userIds.map((userId) => {
          const personItems = cart.filter((item) => item.userId === userId)
          const { addedBy, isMine } = personItems[0]

          return (
            <div key={userId} className="mt-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="min-w-0">
                  <PersonName name={addedBy} note={isMine ? 'you' : ''} isMe={isMine} />
                </h2>
                <span className="font-semibold tabular-nums">{formatPrice(getTotalCents(personItems))}</span>
              </div>
              <ul className="mt-1">
                {personItems.map((item) => (
                  <CartItem
                    key={item.id}
                    item={item}
                    canAdd={order.canAdd}
                    changeQuantity={changeQuantity}
                    removeFromCart={removeFromCart}
                  />
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-ink pt-4">
        <span className="font-semibold">Estimated total</span>
        <span className="text-3xl font-bold tracking-tight tabular-nums">{formatPrice(totalCents)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Final price comes from Walmart</p>

      {isCloseToMinimum && (
        <p className="mt-3 rounded-lg bg-basket/30 p-3 text-sm">
          Close to $35. Add a little more in case Walmart's prices are different.
        </p>
      )}

      <SendToWalmart
        groupId={groupId}
        order={order}
        isDisabled={totalCents < FREE_DELIVERY_CENTS}
        onChange={onChange}
      />
    </section>
  )
}

export default SharedCart
