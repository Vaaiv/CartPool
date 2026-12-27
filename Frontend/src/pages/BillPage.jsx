import { useState } from 'react'
import { Link } from 'react-router'
import PersonBill from '../components/PersonBill.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import { parsePrice } from '../utils/parsePrice.js'
import { splitBill } from '../utils/splitBill.js'

function BillPage({ cart, openWalmart }) {
  const [taxInput, setTaxInput] = useState('')
  const [feesInput, setFeesInput] = useState('')
  const [walmartMessage, setWalmartMessage] = useState('')

  // Only what was changed on the bill, saved by item key.
  const [billChanges, setBillChanges] = useState({})

  function changeBillItem(key, change) {
    setBillChanges({
      ...billChanges,
      [key]: { ...billChanges[key], ...change },
    })
  }

  function handleOpenWalmart() {
    const opened = openWalmart()
    setWalmartMessage(
      opened ? '' : 'Your browser blocked the new tab. Allow pop-ups and try again.',
    )
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-lg p-6">
        <h1 className="text-2xl font-bold">Bill</h1>
        <p className="mt-4">The cart is empty, so there is nothing to split.</p>
        <Link to="/cart" className="mt-4 inline-block text-green-700 underline">
          Back to cart
        </Link>
      </main>
    )
  }

  // Start with the cart items, then apply the changes made on this page.
  const billItems = cart.map((item) => {
    const key = item.addedBy + '|' + item.productId
    const cartCents = item.priceCents * item.quantity
    const billItem = {
      key: key,
      name: item.name,
      quantity: item.quantity,
      addedBy: item.addedBy,
      received: true,
      priceInput: (cartCents / 100).toFixed(2),
      ...billChanges[key],
    }

    // An empty price box is a mistake here, not a free item.
    const isEmpty = billItem.priceInput.trim() === ''
    return {
      ...billItem,
      finalCents: isEmpty ? null : parsePrice(billItem.priceInput),
    }
  })

  const taxCents = parsePrice(taxInput)
  const feesCents = parsePrice(feesInput)

  // parsePrice returns null when the text is not a price.
  const hasError =
    taxCents === null ||
    feesCents === null ||
    billItems.some((item) => item.received && item.finalCents === null)
  const nothingReceived = billItems.every((item) => !item.received)

  const people = splitBill(billItems, hasError ? 0 : taxCents + feesCents)

  let totalCents = 0
  for (const person of people) {
    totalCents = totalCents + person.totalCents
  }

  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-2xl font-bold">Bill</h1>

      <div className="mt-2 flex gap-4">
        <Link to="/cart" className="text-green-700 underline">
          Back to cart
        </Link>
        <button
          type="button"
          onClick={handleOpenWalmart}
          className="text-green-700 underline"
        >
          Open Walmart cart
        </button>
      </div>
      <p role="status" className="text-red-700">{walmartMessage}</p>

      <p className="mt-4 text-gray-600">
        After you order, copy the tax and fees from your final Walmart receipt.
        Untick items that did not arrive and fix any prices that changed.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <label className="font-medium">
          Tax ($)
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={taxInput}
            onChange={(event) => setTaxInput(event.target.value)}
            className="mt-1 w-full rounded border border-gray-300 p-2"
          />
        </label>
        <label className="font-medium">
          Fees ($)
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={feesInput}
            onChange={(event) => setFeesInput(event.target.value)}
            className="mt-1 w-full rounded border border-gray-300 p-2"
          />
        </label>
      </div>

      <ul className="mt-6 grid gap-4">
        {people.map((person) => (
          <PersonBill
            key={person.name}
            person={person}
            items={billItems.filter((item) => item.addedBy === person.name)}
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
