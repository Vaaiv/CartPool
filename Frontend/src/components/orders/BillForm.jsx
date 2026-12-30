import { useAction } from '../../hooks/useAction.js'
import { saveBill } from '../../services/orderService.js'
import { parsePrice } from '../../utils/parsePrice.js'

// The tax box and the save button on the bill. Only the starter sees it, after ordering.
// newPrices has the prices that were changed on the page but are not saved yet.
function BillForm({
  groupId,
  orderId,
  savedCents,
  taxInput,
  setTaxInput,
  newPrices,
  hasError,
  onSaved,
}) {
  const { isBusy, errorMessage, run } = useAction()
  const taxCents = parsePrice(taxInput)
  // An empty box is not the same as "no tax". That has to be a 0.
  const isEmpty = taxInput.trim() === ''
  const isSaved = !hasError && !isEmpty && taxCents === savedCents && newPrices.length === 0

  function handleSubmit(event) {
    event.preventDefault()
    run(async () => {
      await saveBill(groupId, orderId, taxCents, newPrices)
      onSaved()
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="block font-semibold">
        Tax ($)
        <input
          inputMode="decimal"
          placeholder="0.00"
          value={taxInput}
          onChange={(event) => setTaxInput(event.target.value)}
          className="field mt-1.5 font-normal tabular-nums"
        />
      </label>
      <p className="mt-2 text-sm text-muted">
        Copy it from your Walmart receipt. Type 0 if there was no tax. Also fix any item prices that
        changed.
      </p>
      <button
        type="submit"
        disabled={isBusy || hasError || isEmpty || isSaved}
        className="button button-main mt-3 w-full"
      >
        Save bill
      </button>
      <p role="status" className="mt-2 font-semibold empty:hidden">
        {isSaved && (
          <span className="text-brand">
            Saved. Everyone sees this bill, and the cart is in your past carts.
          </span>
        )}
        {!isSaved && newPrices.length > 0 && 'Your roommates see the new prices after you save.'}
      </p>
      <p role="alert" className="mt-2 font-semibold text-red-700 empty:hidden">
        {errorMessage}
      </p>
    </form>
  )
}

export default BillForm
