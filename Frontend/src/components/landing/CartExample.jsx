import PersonName from '../PersonName.jsx'
import ProgressBar from '../ProgressBar.jsx'
import { formatPrice } from '../../utils/formatPrice.js'

// Example numbers for the landing page only.
const PEOPLE = [
  { name: 'Sam', items: 'Milk, eggs, bread', cents: 1420 },
  { name: 'Alex', items: 'Pasta, tomato sauce, bananas', cents: 1135 },
  { name: 'Priya', items: 'Rice, yogurt, spinach', cents: 1095 },
]

// Shows visitors what a shared cart looks like, using the real progress bar.
function CartExample() {
  let totalCents = 0
  for (const person of PEOPLE) {
    totalCents += person.cents
  }

  return (
    <div className="card w-full max-w-md p-6 text-ink shadow-xl sm:p-7">
      <p className="mb-4 text-sm text-muted">Example cart</p>
      <ProgressBar totalCents={totalCents} />

      <ul className="mt-5">
        {PEOPLE.map((person) => (
          <li key={person.name} className="border-t border-line py-4">
            <div className="flex items-center justify-between gap-4">
              <PersonName name={person.name} />
              <span className="font-semibold tabular-nums">{formatPrice(person.cents)}</span>
            </div>
            <p className="mt-1 pl-10.5 text-muted">{person.items}</p>
          </li>
        ))}
      </ul>

      <p className="flex items-end justify-between border-t border-ink pt-4">
        <span className="font-semibold">Total before tax</span>
        <span className="text-3xl font-bold tracking-tight tabular-nums">
          {formatPrice(totalCents)}
        </span>
      </p>
    </div>
  )
}

export default CartExample
