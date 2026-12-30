import { useState } from 'react'
import { Link, useParams } from 'react-router'
import PageMessage from '../components/PageMessage.jsx'
import PersonBill from '../components/PersonBill.jsx'
import SendAgain from '../components/orders/SendAgain.jsx'
import BillForm from '../components/orders/BillForm.jsx'
import { useAction } from '../hooks/useAction.js'
import { usePolledData } from '../hooks/usePolledData.js'
import { WALMART_CART_URL } from '../services/walmartLink.js'
import { setReceived } from '../services/checkService.js'
import { formatPrice } from '../utils/formatPrice.js'
import { parsePrice } from '../utils/parsePrice.js'
import { splitBill } from '../utils/splitBill.js'

function BillPage() {
  // From the address: /carts/5/orders/8/bill
  const { groupId, orderId } = useParams()
  const { data, errorMessage, reload } = usePolledData(
    '/api/groups/' + encodeURIComponent(groupId) + '/orders/' + encodeURIComponent(orderId),
  )
  const receivedAction = useAction()
  // null means the starter did not type anything yet, so we show the saved tax.
  const [typedTax, setTypedTax] = useState(null)

  // Prices typed on this page, by item id. They reach the server with "Save bill".
  const [billChanges, setBillChanges] = useState({})

  function changeBillItem(key, change) {
    setBillChanges({
      ...billChanges,
      [key]: { ...billChanges[key], ...change },
    })
  }

  if (!data) {
    return (
      <PageMessage>
        <p>{errorMessage === '' ? 'Loading...' : errorMessage}</p>
        <Link to="/carts" className="mt-4 inline-block underline">
          All my carts
        </Link>
      </PageMessage>
    )
  }

  const { name: orderName, items: cart, isStarter, isClosed, startedBy } = data.order
  const savedTaxCents = data.order.taxCents
  const savedTax = savedTaxCents === null ? '' : (savedTaxCents / 100).toFixed(2)
  const taxInput = typedTax ?? savedTax

  // Saved on the server, which also notifies the person who added the item.
  function changeReceived(itemId, isReceived) {
    receivedAction.run(async () => {
      try {
        await setReceived(groupId, orderId, itemId, isReceived)
      } finally {
        reload()
      }
    })
  }

  if (cart.length === 0) {
    return (
      <PageMessage>
        <h1 className="text-3xl leading-tight font-bold tracking-tight wrap-anywhere">Bill for {orderName}</h1>
        <p className="mt-4">The cart is empty, so there is nothing to split.</p>
        <Link to={'/carts/' + groupId} className="mt-4 inline-block underline">
          Back to cart
        </Link>
      </PageMessage>
    )
  }

  // Start with the cart items, then apply the changes made on this page.
  const billItems = cart.map((item) => {
    const savedCents = item.finalCents ?? item.priceCents * item.quantity
    const billItem = {
      key: item.id,
      userId: item.userId,
      name: item.name,
      quantity: item.quantity,
      addedBy: item.addedBy,
      priceInput: (savedCents / 100).toFixed(2),
      savedCents,
      ...billChanges[item.id],
      received: !item.isMissing,
    }

    // An empty price box is a mistake here, not a free item.
    const isEmpty = billItem.priceInput.trim() === ''
    return {
      ...billItem,
      finalCents: isEmpty ? null : parsePrice(billItem.priceInput),
    }
  })

  const taxCents = parsePrice(taxInput)

  // parsePrice returns null when the text is not a price.
  const hasError =
    taxCents === null ||
    billItems.some((item) => item.received && item.finalCents === null)
  const nothingReceived = billItems.every((item) => !item.received)

  // Prices that are different from what the server has.
  const newPrices = billItems
    .filter((item) => item.received && item.finalCents !== null)
    .filter((item) => item.finalCents !== item.savedCents)
    .map((item) => ({ itemId: item.key, cents: item.finalCents }))

  const people = splitBill(billItems, hasError ? 0 : taxCents)

  let totalCents = 0
  for (const person of people) {
    totalCents = totalCents + person.totalCents
  }

  return (
    <main className="p-6 sm:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-brand">
          <Link to={'/carts/' + groupId} className="underline">
            Back to cart
          </Link>
          <a href={WALMART_CART_URL} target="_blank" rel="noreferrer" className="underline">
            Open Walmart cart
          </a>
          {isStarter && isClosed && <SendAgain items={cart} />}
        </div>
        <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-4xl">
          Bill for {orderName}
        </h1>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
          {/* The tax and the total stay in view on a big screen. */}
          <section
            aria-label="Tax and total"
            className="card p-5 sm:p-6 lg:sticky lg:top-6"
          >
            {isStarter && isClosed ? (
              <BillForm
                groupId={groupId}
                orderId={orderId}
                savedCents={savedTaxCents}
                taxInput={taxInput}
                setTaxInput={setTypedTax}
                newPrices={newPrices}
                hasError={hasError}
                onSaved={reload}
              />
            ) : (
              <>
                <div className="flex justify-between gap-4 font-semibold">
                  <span>Tax</span>
                  <span className="tabular-nums">
                    {savedTaxCents === null ? '--' : formatPrice(savedTaxCents)}
                  </span>
                </div>
                {savedTaxCents === null && (
                  <p className="mt-2 rounded-lg bg-basket/30 p-3 wrap-anywhere">
                    {isClosed
                      ? `${startedBy} still has to add the tax, so these amounts can go up.`
                      : 'The tax is added after the order is placed.'}
                  </p>
                )}
              </>
            )}
            <p className="mt-4 text-muted wrap-anywhere">
              {isStarter
                ? 'Untick items that did not arrive. The person who added them is notified and does not pay for them.'
                : `Only ${startedBy} can change prices and untick items that did not arrive.`}
            </p>

            <p role="alert" className="mt-4 font-semibold text-red-700 empty:hidden">
              {receivedAction.errorMessage}
            </p>
            {hasError && (
              <p role="alert" className="mt-4 font-semibold text-red-700">
                Enter prices as numbers, like 2.50
              </p>
            )}
            {nothingReceived && (
              <p className="mt-4 font-semibold text-red-700">
                Tick at least one item to split the bill
              </p>
            )}

            <div className="mt-6 flex items-end justify-between gap-4 border-t border-ink pt-4">
              <span className="font-semibold">Total</span>
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                {hasError ? '--' : formatPrice(totalCents)}
              </span>
            </div>
          </section>

          <ul className="grid gap-6">
            {people.map((person) => (
              <PersonBill
                key={person.userId}
                person={person}
                items={billItems.filter((item) => item.userId === person.userId)}
                hasError={hasError}
                changeBillItem={changeBillItem}
                changeReceived={changeReceived}
                canChangePrice={isStarter && isClosed}
                canChangeReceived={isStarter && isClosed && !receivedAction.isBusy}
              />
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}

export default BillPage
