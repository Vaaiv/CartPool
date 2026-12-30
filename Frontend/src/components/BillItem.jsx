import { formatPrice } from '../utils/formatPrice.js'

// One item on the bill. The starter can untick it if it did not arrive,
// or change the price to match the receipt. Everyone else only sees it.
function BillItem({ item, changeBillItem, changeReceived, canChangePrice, canChangeReceived }) {
  return (
    <li className="flex items-center gap-2 border-t border-line py-3">
      <label className="flex min-w-0 flex-1 items-center gap-3">
        <input
          type="checkbox"
          checked={item.received}
          disabled={!canChangeReceived}
          onChange={(event) => changeReceived(item.key, event.target.checked)}
          className="h-5 w-5 shrink-0 accent-brand"
        />
        <span className={'min-w-0 wrap-anywhere ' + (item.received ? '' : 'text-muted line-through')}>
          {item.name}{' '}
          <span className="text-sm text-muted">x{item.quantity}</span>
        </span>
      </label>

      {canChangePrice ? (
        <>
          <span aria-hidden="true">$</span>
          <input
            aria-label={'Price of ' + item.name}
            inputMode="decimal"
            value={item.priceInput}
            disabled={!item.received}
            onChange={(event) => changeBillItem(item.key, { priceInput: event.target.value })}
            className="field w-24 text-right tabular-nums disabled:border-line disabled:bg-canvas disabled:text-muted"
          />
        </>
      ) : (
        <span className={'tabular-nums ' + (item.received ? '' : 'text-muted line-through')}>
          {formatPrice(item.savedCents)}
        </span>
      )}
    </li>
  )
}

export default BillItem
