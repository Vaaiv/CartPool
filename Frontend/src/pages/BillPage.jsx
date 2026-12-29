import { useState } from 'react'
import { Link, useParams } from 'react-router'
import PersonBill from '../components/PersonBill.jsx'
import { usePolledData } from '../hooks/usePolledData.js'
import { WALMART_CART_URL } from '../services/walmartLink.js'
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
      <main className="mx-auto max-w-lg p-6">
        <p>{errorMessage === '' ? 'Loading...' : errorMessage}</p>
        <Link to="/carts" className="mt-4 inline-block underline">
          All my carts
        </Link>
      </main>
    )
  }

  const { name: orderName, items: cart } = data.order

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-lg p-6">
        <h1 className="text-2xl font-bold wrap-anywhere">Bill for {orderName}</h1>
        <p className="mt-4">The cart is empty, so there is nothing to split.</p>
        <Link to={'/carts/' + groupId} className="mt-4 inline-block text-green-700 underline">
          Back to cart
        </Link>
      </main>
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
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-2xl font-bold wrap-anywhere">Bill for {orderName}</h1>

      <div className="mt-2 flex gap-4">
        <Link to={'/carts/' + groupId} className="text-green-700 underline">
          Back to cart
        </Link>
        <a
          href={WALMART_CART_URL}
          target="_blank"
          rel="noreferrer"
          className="text-green-700 underline"
        >
          Open Walmart cart
        </a>
      </div>

      <p className="mt-4 text-gray-600">
        After you order, copy the tax from your final Walmart receipt.
        Untick items that did not arrive and fix any prices that changed.
      </p>
      <label className="mt-4 block font-medium">
        Tax ($)
        <input
          inputMode="decimal"
          placeholder="0.00"
          value={taxInput}
          onChange={(event) => setTaxInput(event.target.value)}
          className="mt-1 w-full rounded border border-gray-300 p-2"
        />
      </label>

      <ul className="mt-6 grid gap-4">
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

      {hasError && (
        <p role="alert" className="mt-4 text-red-700">
          Enter prices as numbers, like 2.50
        </p>
      )}
      {nothingReceived && (
        <p className="mt-4 text-red-700">
          Tick at least one item to split the bill
        </p>
      )}

      <div className="mt-4 flex justify-between border-t border-gray-300 pt-2 text-lg font-bold">
        <span>Total</span>
        <span>{hasError ? '--' : formatPrice(totalCents)}</span>
      </div>
    </main>
  )
}

export default BillPage
