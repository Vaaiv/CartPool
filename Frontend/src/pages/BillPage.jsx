import { useState } from 'react'
import { Link, useParams } from 'react-router'
import PageMessage from '../components/PageMessage.jsx'
import PersonBill from '../components/PersonBill.jsx'
import { usePolledData } from '../hooks/usePolledData.js'
import { WALMART_CART_URL, buildWalmartLink } from '../services/walmartLink.js'
import { formatPrice } from '../utils/formatPrice.js'
import { parsePrice } from '../utils/parsePrice.js'
import { splitBill } from '../utils/splitBill.js'

function BillPage() {
  // From the address: /carts/5/orders/8/bill
  const { groupId, orderId } = useParams()
  const { data, errorMessage } = usePolledData(
    '/api/groups/' + encodeURIComponent(groupId) + '/orders/' + encodeURIComponent(orderId),
  )
  const [taxInput, setTaxInput] = useState('')

  // Only what was changed on the bill, saved by item id.
  // These changes and the tax stay in this browser tab.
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

  const { name: orderName, items: cart, isStarter, isClosed } = data.order

  if (cart.length === 0) {
    return (
      <PageMessage>
        <h1 className="font-display text-5xl leading-[1.05] wrap-anywhere">Bill for {orderName}</h1>
        <p className="mt-4">The cart is empty, so there is nothing to split.</p>
        <Link to={'/carts/' + groupId} className="mt-4 inline-block underline">
          Back to cart
        </Link>
      </PageMessage>
    )
  }

  // Start with the cart items, then apply the changes made on this page.
  const billItems = cart.map((item) => {
    const cartCents = item.priceCents * item.quantity
    const billItem = {
      key: item.id,
      userId: item.userId,
      name: item.name,
      quantity: item.quantity,
      addedBy: item.addedBy,
      received: true,
      priceInput: (cartCents / 100).toFixed(2),
      ...billChanges[item.id],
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

  const people = splitBill(billItems, hasError ? 0 : taxCents)

  let totalCents = 0
  for (const person of people) {
    totalCents = totalCents + person.totalCents
  }

  return (
    <main className="min-h-svh bg-brand p-6 text-white sm:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to={'/carts/' + groupId} className="underline">
            Back to cart
          </Link>
          <a href={WALMART_CART_URL} target="_blank" rel="noreferrer" className="underline">
            Open Walmart cart
          </a>
          {/* In case the Walmart tab was closed or did not load. */}
          {isStarter && isClosed && (
            <a href={buildWalmartLink(cart)} target="_blank" rel="noreferrer" className="underline">
              Send all items to Walmart again
            </a>
          )}
        </div>
        <h1 className="mt-2 font-display text-5xl leading-[1.05] wrap-anywhere sm:text-6xl">
          Bill for {orderName}
        </h1>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
          {/* The tax and the total stay in view on a big screen. */}
          <section
            aria-label="Tax and total"
            className="bg-basket p-5 text-ink sm:p-6 lg:sticky lg:top-6"
          >
            <label className="block font-semibold">
              Tax ($)
              <input
                inputMode="decimal"
                placeholder="0.00"
                value={taxInput}
                onChange={(event) => setTaxInput(event.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-4 py-3 text-lg font-normal tabular-nums focus:outline-4 focus:outline-brand"
              />
            </label>
            <p className="mt-3">
              After you order, copy the tax from your final Walmart receipt.
              Untick items that did not arrive and fix any prices that changed.
            </p>
            <p className="mt-3 text-sm">
              Your changes are not saved yet. Only you see them, and reloading the page clears them.
            </p>

            {hasError && (
              <p role="alert" className="mt-4 font-semibold text-red-800">
                Enter prices as numbers, like 2.50
              </p>
            )}
            {nothingReceived && (
              <p className="mt-4 font-semibold text-red-800">
                Tick at least one item to split the bill
              </p>
            )}

            <div className="mt-6 flex items-end justify-between gap-4 border-t-4 border-ink pt-3">
              <span className="text-lg font-semibold">Total</span>
              <span className="font-display text-5xl tabular-nums">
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
              />
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}

export default BillPage
