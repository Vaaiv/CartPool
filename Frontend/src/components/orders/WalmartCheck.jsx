import { useState } from 'react'
import SendAgain from './SendAgain.jsx'
import TimeLeft from './TimeLeft.jsx'
import { useAction } from '../../hooks/useAction.js'
import { useSendToWalmart } from '../../hooks/useSendToWalmart.js'
import { getWaitingFor } from '../../utils/orderPeople.js'
import { finishOrder, giveTime, markFound, markMissing } from '../../services/checkService.js'

const MINUTES = [10, 15]

// The starter's checklist while Walmart is open in another tab.
// Unticking an item means Walmart doesn't have it.
function WalmartCheck({ groupId, order, onChange }) {
  // Unticked here, but the roommates don't know it yet.
  const [uncheckedIds, setUncheckedIds] = useState([])
  const [minutes, setMinutes] = useState(MINUTES[0])
  const action = useAction()
  const walmart = useSendToWalmart(groupId, order.id, onChange)

  const sentItems = order.items.filter((item) => item.sentQuantity > 0)
  const newItems = order.items.filter(
    (item) => !item.isMissing && item.quantity > item.sentQuantity,
  )
  const unchecked = sentItems.filter((item) => !item.isMissing && uncheckedIds.includes(item.id))
  const isTellingOthers = unchecked.some((item) => !item.isMine)
  const isEveryoneDone = getWaitingFor(order).length === 0
  const isBusy = action.isBusy || walmart.isBusy

  // Does something on the server, then loads the cart again.
  function runAndReload(work) {
    action.run(async () => {
      try {
        await work()
      } finally {
        onChange()
      }
    })
  }

  function handleTick(item) {
    if (item.isMissing) {
      runAndReload(() => markFound(groupId, order.id, item.id))
    } else if (uncheckedIds.includes(item.id)) {
      setUncheckedIds(uncheckedIds.filter((id) => id !== item.id))
    } else {
      setUncheckedIds([...uncheckedIds, item.id])
    }
  }

  function handleMissing() {
    const ids = unchecked.map((item) => item.id)
    runAndReload(async () => {
      await markMissing(groupId, order.id, ids, minutes)
      setUncheckedIds([])
    })
  }

  function handleFinish() {
    const isWaiting = order.secondsLeft > 0 && !isEveryoneDone
    const isSure = window.confirm(
      (isWaiting ? 'Your roommates still have time to add something. ' : '') +
        'Did you place the order on Walmart? This closes the cart for everyone. Next, you add the tax to the bill.',
    )
    if (isSure) {
      runAndReload(() => finishOrder(groupId, order.id))
    }
  }

  return (
    <section aria-labelledby="walmart-check" className="card mt-6 p-5 sm:p-6">
      <h2 id="walmart-check" className="text-2xl font-bold tracking-tight">
        Is everything in your Walmart cart?
      </h2>
      <p className="mt-1 text-muted">
        Untick what is missing or out of stock. Also remove anything on Walmart that is not on this
        list.
      </p>

      <ul className="mt-4">
        {sentItems.map((item) => (
          <li key={item.id} className="border-t border-line">
            <label className="flex items-center gap-3 py-3">
              <input
                type="checkbox"
                checked={!item.isMissing && !uncheckedIds.includes(item.id)}
                disabled={isBusy}
                onChange={() => handleTick(item)}
                className="h-5 w-5 shrink-0 accent-brand"
              />
              <span className="min-w-0 flex-1 wrap-anywhere">
                <span className={item.isMissing ? 'text-muted line-through' : ''}>{item.name}</span>{' '}
                <span className="text-sm text-muted">x{item.sentQuantity}</span>
                <span className="block text-sm text-muted">
                  {item.isMine ? 'You' : item.addedBy}
                  {item.isMissing && (item.isMine ? ', missing' : ', missing and notified')}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {unchecked.length > 0 && (
        <div className="rounded-lg bg-basket/30 p-4">
          {isTellingOthers && (
            <fieldset>
              <legend className="font-semibold">
                How long can they take to add something else?
              </legend>
              <div className="mt-2 flex gap-5">
                {MINUTES.map((choice) => (
                  <label key={choice} className="flex items-center gap-2 py-1">
                    <input
                      type="radio"
                      name="minutes"
                      checked={minutes === choice}
                      onChange={() => setMinutes(choice)}
                      className="h-5 w-5 accent-brand"
                    />
                    {choice} minutes
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={handleMissing}
            className={'button button-main ' + (isTellingOthers ? 'mt-3' : '')}
          >
            {isTellingOthers ? 'Mark as missing and notify' : 'Mark as missing'}
          </button>
        </div>
      )}

      {order.secondsLeft !== null && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg bg-mint p-4">
          <p className="min-w-0 flex-1 basis-56 wrap-anywhere">
            <TimeLeft secondsLeft={order.secondsLeft} />
            <span className="block">
              {order.timeRequests.length > 0
                ? `${order.timeRequests.join(' and ')} asked for more time.`
                : isEveryoneDone
                  ? 'Everyone is done adding, so you do not have to wait.'
                  : 'Your roommates can add something else until then.'}
            </span>
          </p>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => runAndReload(() => giveTime(groupId, order.id))}
            className="button button-quiet"
          >
            Give 10 more minutes
          </button>
        </div>
      )}

      {newItems.length > 0 && (
        <div className="mt-4 rounded-lg bg-mint p-4">
          <p className="font-semibold">Not in your Walmart cart yet</p>
          <ul className="mt-1">
            {newItems.map((item) => (
              <li key={item.id} className="wrap-anywhere">
                {item.name} x{item.quantity - item.sentQuantity} ({item.isMine ? 'you' : item.addedBy})
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={isBusy}
            onClick={walmart.send}
            className="button button-main mt-3"
          >
            Send new items to Walmart
          </button>
        </div>
      )}

      <p role="alert" className="mt-4 font-semibold text-red-700 empty:hidden">
        {action.errorMessage || walmart.errorMessage}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink pt-5">
        <button
          type="button"
          disabled={isBusy || unchecked.length > 0 || newItems.length > 0}
          onClick={handleFinish}
          className="button button-main"
        >
          I placed the order
        </button>
        <SendAgain items={sentItems} />
      </div>
    </section>
  )
}

export default WalmartCheck
