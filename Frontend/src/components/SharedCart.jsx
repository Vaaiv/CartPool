import CartItem from './CartItem.jsx'
import ProgressBar from './ProgressBar.jsx'
import SendToWalmart from './SendToWalmart.jsx'
import {
  CLOSE_TOTAL_CENTS,
  FREE_DELIVERY_CENTS,
  getTotalCents,
} from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

function SharedCart({ groupId, order, itemError, changeQuantity, removeFromCart }) {
  const cart = order.items
  const totalCents = getTotalCents(cart)
  const isCloseToMinimum =
    totalCents >= FREE_DELIVERY_CENTS && totalCents <= CLOSE_TOTAL_CENTS

  // A Set keeps each person only once. We use the id, because two roommates
  // can have the same name.
  const userIds = [...new Set(cart.map((item) => item.userId))]

  return (
    <section className="mt-4 self-start rounded border border-gray-200 p-4">
      <ProgressBar totalCents={totalCents} />

      {itemError !== '' && (
        <p role="alert" className="mt-4 text-red-700">
          {itemError}
        </p>
      )}

      {cart.length === 0 && <p className="mt-4">The cart is empty</p>}

      {userIds.map((userId) => {
        const personItems = cart.filter((item) => item.userId === userId)
        const { addedBy, isMine } = personItems[0]

        return (
          <div key={userId} className="mt-4">
            <div className="flex justify-between border-b border-gray-200 pb-1 font-bold">
              <h2>{isMine ? addedBy + ' (you)' : addedBy}</h2>
              <span>{formatPrice(getTotalCents(personItems))}</span>
            </div>
            <ul>
              {personItems.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  changeQuantity={changeQuantity}
                  removeFromCart={removeFromCart}
                />
              ))}
            </ul>
          </div>
        )
      })}

      <div className="mt-4 flex justify-between border-t border-gray-300 pt-2 font-bold">
        <span>Estimated total</span>
        <span>{formatPrice(totalCents)}</span>
      </div>
      <p className="text-sm text-gray-600">Final price comes from Walmart</p>

      {isCloseToMinimum && (
        <p className="mt-2 text-sm">
          Close to $35. Add a little more in case Walmart's prices are different.
        </p>
      )}

      <SendToWalmart
        groupId={groupId}
        order={order}
        isDisabled={totalCents < FREE_DELIVERY_CENTS}
      />
    </section>
  )
}

export default SharedCart
