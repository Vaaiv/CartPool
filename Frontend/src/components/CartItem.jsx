import { formatPrice } from '../utils/formatPrice.js'

function CartItem({ item, canAdd, changeQuantity, removeFromCart }) {
  // What is already in the Walmart cart can't be taken back here.
  const canDecrease = item.isMine && !item.isMissing && item.quantity > item.sentQuantity
  const canIncrease = item.isMine && !item.isMissing && canAdd
  const canRemove = item.isMine && item.sentQuantity === 0

  return (
    <li className="border-t border-line py-3 first:border-t-0">
      <div className="flex justify-between gap-4">
        <span className={'min-w-0 wrap-anywhere ' + (item.isMissing ? 'text-muted line-through' : '')}>
          {item.name} <span className="text-sm text-muted">{item.size}</span>
        </span>
        <span className="font-semibold tabular-nums">
          {item.isMissing ? 'Missing' : formatPrice(item.priceCents * item.quantity)}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-3">
        {canDecrease && (
          <button
            type="button"
            aria-label={'Decrease ' + item.name}
            onClick={() => changeQuantity(item.id, -1)}
            className="button button-quiet h-9 w-9 p-0 leading-none"
          >
            -
          </button>
        )}

        <span className="tabular-nums">Qty {item.quantity}</span>

        {canIncrease && (
          <button
            type="button"
            aria-label={'Increase ' + item.name}
            onClick={() => changeQuantity(item.id, 1)}
            className="button button-quiet h-9 w-9 p-0 leading-none"
          >
            +
          </button>
        )}
        {canRemove && (
          <button
            type="button"
            aria-label={'Remove ' + item.name}
            onClick={() => removeFromCart(item.id)}
            className="ml-auto py-2 text-red-700 underline"
          >
            Remove
          </button>
        )}
      </div>
    </li>
  )
}

export default CartItem
