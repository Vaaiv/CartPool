import BillItem from './BillItem.jsx'
import NameTag from './NameTag.jsx'
import { formatPrice } from '../utils/formatPrice.js'

// Shows one roommate's items and what they owe.
function PersonBill({ person, items, hasError, changeBillItem }) {
  // Don't show amounts while a typed price is not valid.
  function showAmount(cents) {
    return hasError ? '--' : formatPrice(cents)
  }

  return (
    <li className="bg-white p-5 text-ink sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="min-w-0">
          <NameTag className="bg-ink text-white">{person.name}</NameTag>
        </h2>
        <span className="font-display text-4xl tabular-nums">{showAmount(person.totalCents)}</span>
      </div>

      <ul className="mt-4">
        {items.map((item) => (
          <BillItem key={item.key} item={item} changeBillItem={changeBillItem} />
        ))}
      </ul>

      <div className="flex justify-between border-t-4 border-ink pt-3">
        <span>Items</span>
        <span className="tabular-nums">{showAmount(person.itemsCents)}</span>
      </div>
      <div className="mt-1 flex justify-between">
        <span>Share of tax</span>
        <span className="tabular-nums">{showAmount(person.shareCents)}</span>
      </div>
    </li>
  )
}

export default PersonBill
