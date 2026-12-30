import { formatPrice } from '../utils/formatPrice.js'

function CartItem({ item, changeQuantity, removeFromCart }) {
  return (
    <li className="border-t border-dashed border-gray-400 py-3 first:border-t-0">
      <div className="flex justify-between gap-4">
        <span className="min-w-0 wrap-anywhere">
          {item.name} <span className="text-sm text-gray-600">{item.size}</span>
        </span>
        <span className="font-semibold tabular-nums">{formatPrice(item.priceCents * item.quantity)}</span>
      </div>

      <div className="mt-2 flex items-center gap-3">
        {item.isMine && (
          <button
            type="button"
            aria-label={'Decrease ' + item.name}
            onClick={() => changeQuantity(item.id, -1)}
            className="pill pill-on-light h-10 w-10 border-2 border-ink text-lg leading-none hover:bg-ink hover:text-white"
          >
            -
          </button>
        )}

        <span className="tabular-nums">Qty {item.quantity}</span>

        {item.isMine && (
          <>
            <button
              type="button"
              aria-label={'Increase ' + item.name}
              onClick={() => changeQuantity(item.id, 1)}
              className="pill pill-on-light h-10 w-10 border-2 border-ink text-lg leading-none hover:bg-ink hover:text-white"
            >
              +
            </button>
            <button
              type="button"
              aria-label={'Remove ' + item.name}
              onClick={() => removeFromCart(item.id)}
              className="ml-auto py-2 text-red-700 underline"
            >
              Remove
            </button>
          </>
        )}
      </div>
    </li>
  )
}

export default CartItem
