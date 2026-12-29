import { formatPrice } from '../../utils/formatPrice.js'

// Example numbers for the landing page only.
const SHARES = [
  { name: 'Sam', cents: 1420 },
  { name: 'Alex', cents: 1135 },
  { name: 'Priya', cents: 1095 },
]

function BillExample() {
  let totalCents = 0
  for (const share of SHARES) {
    totalCents += share.cents
  }

  return (
    <div className="w-full max-w-md -rotate-2 bg-white p-6 text-ink sm:p-8">
      <p className="font-display text-3xl">One order, three shares</p>
      <p className="mt-1 text-sm text-gray-600">Example bill</p>

      <ul className="mt-5">
        {SHARES.map((share) => (
          <li
            key={share.name}
            className="flex justify-between border-t border-dashed border-gray-400 py-3 text-lg"
          >
            <span>{share.name}</span>
            <span className="font-semibold tabular-nums">{formatPrice(share.cents)}</span>
          </li>
        ))}
      </ul>

      <p className="flex items-end justify-between border-t-4 border-ink pt-3">
        <span className="text-lg font-semibold">Total</span>
        <span className="font-display text-5xl tabular-nums">{formatPrice(totalCents)}</span>
      </p>
      <p className="mt-4 bg-brand px-3 py-2 font-semibold text-white">Free delivery unlocked!</p>
    </div>
  )
}

export default BillExample
