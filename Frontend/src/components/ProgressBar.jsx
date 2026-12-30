import { FREE_DELIVERY_CENTS } from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

// A small version of the landing page basket.
function SmallBasket() {
  return (
    <svg viewBox="0 0 48 40" aria-hidden="true" className="h-10 w-12">
      <path d="M10 18 C10 0 38 0 38 18" fill="none" stroke="#0c140f" strokeWidth="4" />
      <path d="M4 17 H44 L39 36 Q38 39 35 39 H13 Q10 39 9 36 Z" fill="#ffc629" />
      <path d="M15 24 v8 M24 24 v8 M33 24 v8" stroke="#0c140f" strokeWidth="4" strokeLinecap="round" />
      <rect x="1" y="14" width="46" height="7" rx="3" fill="#e59f0c" />
    </svg>
  )
}

// The basket rides along the bar as the cart gets closer to $35.
function ProgressBar({ totalCents }) {
  let message
  let percent

  if (totalCents >= FREE_DELIVERY_CENTS) {
    message = 'Free delivery unlocked!'
    percent = 100
  } else {
    message = formatPrice(FREE_DELIVERY_CENTS - totalCents) + ' more to go'
    percent = (totalCents / FREE_DELIVERY_CENTS) * 100
  }

  // We move things with transform because the browser can do that smoothly.
  // Changing width would make it work out the whole page again on every frame.
  const movement = 'transition-transform duration-500 ease-out motion-reduce:transition-none'

  return (
    <div>
      <p className="font-display text-3xl tabular-nums">{message}</p>

      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-valuetext={message}
        className="relative mt-2 h-10 overflow-hidden"
      >
        <div className="absolute inset-x-0 bottom-1 h-4 overflow-hidden rounded-full bg-gray-200">
          <div
            className={'h-full origin-left bg-brand ' + movement}
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
        {/* right-12 leaves room for the basket itself at the end of the bar. */}
        <div
          className={'absolute inset-y-0 right-12 left-0 ' + movement}
          style={{ transform: `translateX(${percent}%)` }}
        >
          <SmallBasket />
        </div>
      </div>
    </div>
  )
}

export default ProgressBar
