import { useEffect, useRef } from 'react'
import { joinNames } from '../../utils/joinNames.js'

// Shown every time before we put a whole list of items in the Walmart cart.
// isAgain means the same items were sent before.
// waitingFor has the roommates who did not say yet that they are done.
// <dialog> keeps the keyboard inside it and closes with Escape, all by itself.
function WalmartWarning({ isAgain = false, waitingFor = [], onContinue, onClose }) {
  const noItems = waitingFor.filter((person) => !person.hasItems).map((person) => person.name)
  const stillAdding = waitingFor.filter((person) => person.hasItems).map((person) => person.name)
  const dialogRef = useRef(null)

  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="walmart-warning"
      className="card m-auto w-[calc(100%-3rem)] max-w-md p-6 text-ink backdrop:bg-ink/50 sm:p-8"
    >
      <h2 id="walmart-warning" className="text-2xl font-bold tracking-tight">
        Check your Walmart cart first
      </h2>
      <p className="mt-3">
        Careful, there could be things in it already from before. Remove anything that is not on
        your CartPool list, so nobody pays for it.
      </p>
      {noItems.length > 0 && (
        <p className="mt-3 rounded-lg bg-basket/30 p-3 wrap-anywhere">
          {joinNames(noItems)} {noItems.length === 1 ? 'has' : 'have'} not added anything. If you
          open Walmart now, they are left out of this order.
        </p>
      )}
      {stillAdding.length > 0 && (
        <p className="mt-3 rounded-lg bg-basket/30 p-3 wrap-anywhere">
          {joinNames(stillAdding)} {stillAdding.length === 1 ? 'is' : 'are'} still adding. If you
          open Walmart now, they can't add more items.
        </p>
      )}
      {isAgain && (
        <p className="mt-3 rounded-lg bg-basket/30 p-3">
          You sent these items before. If they are still in your Walmart cart, this adds them a
          second time.
        </p>
      )}
      <p className="mt-3">
        If an item is missing or out of stock on Walmart, come back here and untick it.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={onContinue} className="button button-main">
          Open Walmart
        </button>
        <button type="button" onClick={() => dialogRef.current.close()} className="button button-quiet">
          Go back
        </button>
      </div>
    </dialog>
  )
}

export default WalmartWarning
