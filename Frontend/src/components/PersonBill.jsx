import BillItem from './BillItem.jsx'
import PersonName from './PersonName.jsx'
import { formatPrice } from '../utils/formatPrice.js'

// Shows one roommate's items and what they owe.
function PersonBill({
  person,
  items,
  hasError,
  changeBillItem,
  changeReceived,
  canChangePrice,
  canChangeReceived,
}) {
  // Don't show amounts while a typed price is not valid.
  function showAmount(cents) {
    return hasError ? '--' : formatPrice(cents)
  }

  return (
    <li className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="min-w-0">
          <PersonName name={person.name} />
        </h2>
        <span className="text-2xl font-bold tracking-tight tabular-nums">{showAmount(person.totalCents)}</span>
      </div>

      <ul className="mt-4">
        {items.map((item) => (
          <BillItem
            key={item.key}
            item={item}
            changeBillItem={changeBillItem}
            changeReceived={changeReceived}
            canChangePrice={canChangePrice}
            canChangeReceived={canChangeReceived}
          />
        ))}
      </ul>

      <div className="flex justify-between border-t border-ink pt-3 text-muted">
        <span>Items</span>
        <span className="tabular-nums">{showAmount(person.itemsCents)}</span>
      </div>
      <div className="mt-1 flex justify-between text-muted">
        <span>Share of tax</span>
        <span className="tabular-nums">{showAmount(person.shareCents)}</span>
      </div>
    </li>
  )
}

export default PersonBill
