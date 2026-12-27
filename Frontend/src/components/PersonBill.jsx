import BillItem from './BillItem.jsx'
import { formatPrice } from '../utils/formatPrice.js'

// Shows one roommate's items and what they owe.
function PersonBill({ person, items, hasError, changeBillItem }) {
  // Don't show amounts while a typed price is not valid.
  function showAmount(cents) {
    return hasError ? '--' : formatPrice(cents)
  }

  return (
    <li className="rounded border border-gray-200 p-4">
      <div className="flex justify-between gap-2 text-lg font-bold">
        <h2>{person.name}</h2>
        <span>{showAmount(person.totalCents)}</span>
      </div>

      <ul className="my-2 border-y border-gray-200 py-1">
        {items.map((item) => (
          <BillItem key={item.key} item={item} changeBillItem={changeBillItem} />
        ))}
      </ul>

      <div className="flex justify-between text-sm text-gray-600">
        <span>Items</span>
        <span>{showAmount(person.itemsCents)}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>Share of tax and fees</span>
        <span>{showAmount(person.shareCents)}</span>
      </div>
    </li>
  )
}

export default PersonBill
