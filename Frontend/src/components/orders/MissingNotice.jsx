import TimeLeft from './TimeLeft.jsx'
import { useAction } from '../../hooks/useAction.js'
import { askForTime } from '../../services/checkService.js'

// For someone whose item is not available on Walmart.
function MissingNotice({ groupId, order, onChange }) {
  const { isBusy, errorMessage, run } = useAction()
  const myMissing = order.items.filter((item) => item.isMine && item.isMissing)

  // The starter has the checklist instead.
  if (order.isStarter || myMissing.length === 0) {
    return null
  }

  function handleAsk() {
    run(async () => {
      await askForTime(groupId, order.id)
      onChange()
    })
  }

  return (
    <section
      aria-labelledby="missing-items"
      className="mt-6 rounded-2xl border border-basket bg-basket/25 p-5 sm:p-6"
    >
      <h2 id="missing-items" className="text-xl font-bold tracking-tight">
        Walmart does not have {myMissing.length === 1 ? 'this item' : 'these items'}
      </h2>
      <ul className="mt-2">
        {myMissing.map((item) => (
          <li key={item.id} className="font-semibold wrap-anywhere">
            {item.name}
          </li>
        ))}
      </ul>
      <p className="mt-3 wrap-anywhere">
        <TimeLeft secondsLeft={order.secondsLeft ?? 0} />
        <span className="block">
          {order.canAdd
            ? `Search below and add something else, or ${order.startedBy} will order without it.`
            : `${order.startedBy} can order now. You can still ask for more time.`}
        </span>
      </p>

      {order.hasAskedForTime ? (
        <p className="mt-3 font-semibold wrap-anywhere">
          You asked {order.startedBy} for more time.
        </p>
      ) : (
        <button
          type="button"
          disabled={isBusy}
          onClick={handleAsk}
          className="button button-quiet mt-4"
        >
          Ask for more time
        </button>
      )}
      <p role="alert" className="mt-2 font-semibold text-red-700 empty:hidden">
        {errorMessage}
      </p>
    </section>
  )
}

export default MissingNotice
