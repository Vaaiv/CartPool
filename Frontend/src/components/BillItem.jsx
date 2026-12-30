// One item on the bill. Untick it if it did not arrive,
// or change the price to match the receipt.
function BillItem({ item, changeBillItem }) {
  return (
    <li className="flex items-center gap-2 border-t border-dashed border-gray-400 py-3">
      <label className="flex min-w-0 flex-1 items-center gap-3">
        <input
          type="checkbox"
          checked={item.received}
          onChange={(event) =>
            changeBillItem(item.key, { received: event.target.checked })
          }
          className="h-6 w-6 shrink-0 accent-brand"
        />
        <span className={'min-w-0 wrap-anywhere ' + (item.received ? '' : 'text-gray-600 line-through')}>
          {item.name}{' '}
          <span className="text-sm text-gray-600">x{item.quantity}</span>
        </span>
      </label>

      <span aria-hidden="true">$</span>
      <input
        aria-label={'Price of ' + item.name}
        inputMode="decimal"
        value={item.priceInput}
        disabled={!item.received}
        onChange={(event) =>
          changeBillItem(item.key, { priceInput: event.target.value })
        }
        className="w-24 rounded-lg border-2 border-ink bg-white p-2 text-right tabular-nums focus:outline-4 focus:outline-basket disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-600"
      />
    </li>
  )
}

export default BillItem
