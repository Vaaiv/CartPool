// One item on the bill. Untick it if it did not arrive,
// or change the price to match the receipt.
function BillItem({ item, changeBillItem }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <label className="flex min-w-0 flex-1 items-center gap-3">
        <input
          type="checkbox"
          checked={item.received}
          onChange={(event) =>
            changeBillItem(item.key, { received: event.target.checked })
          }
          className="h-5 w-5 shrink-0"
        />
        <span className={item.received ? '' : 'text-gray-600 line-through'}>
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
        className="w-20 rounded border border-gray-300 p-2 text-right disabled:bg-gray-100 disabled:text-gray-600"
      />
    </li>
  )
}

export default BillItem
