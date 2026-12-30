import { FREE_DELIVERY_CENTS } from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

// Shows how close the cart is to free delivery.
function ProgressBar({ totalCents }) {
  let message
  let percent

  if (totalCents >= FREE_DELIVERY_CENTS) {
    message = 'Free delivery reached'
    percent = 100
  } else {
    message = formatPrice(FREE_DELIVERY_CENTS - totalCents) + ' more to go'
    percent = (totalCents / FREE_DELIVERY_CENTS) * 100
  }

  return (
    <div>
      <p className="text-xl font-bold tracking-tight tabular-nums">{message}</p>

      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-valuetext={message}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-line"
      >
        {/* We stretch the bar with transform because the browser can do that smoothly.
            Changing width would make it work out the page again on every frame. */}
        <div
          className="h-full origin-left bg-brand transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted">Goal: $35 for free delivery</p>
    </div>
  )
}

export default ProgressBar
