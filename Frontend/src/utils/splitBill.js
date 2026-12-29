// Splits cents equally. Leftover cents go out one at a time,
// so 200 cents for 3 people gives [67, 67, 66].
export function splitEqually(cents, peopleCount) {
  const share = Math.floor(cents / peopleCount)
  const leftover = cents % peopleCount

  const shares = []
  for (let i = 0; i < peopleCount; i++) {
    shares.push(i < leftover ? share + 1 : share)
  }
  return shares
}

// Works out what each person owes: their own items + a share of the tax.
// Items that did not arrive are free, and people who got nothing pay nothing.
export function splitBill(billItems, taxCents) {
  const receivedItems = billItems.filter((item) => item.received)

  // A Set keeps each person only once. We use the id, because two roommates
  // can have the same name.
  const userIds = [...new Set(billItems.map((item) => item.userId))]
  const payers = [...new Set(receivedItems.map((item) => item.userId))]
  const taxShares = splitEqually(taxCents, payers.length)

  return userIds.map((userId) => {
    const name = billItems.find((item) => item.userId === userId).addedBy

    let itemsCents = 0
    for (const item of receivedItems) {
      if (item.userId === userId) {
        itemsCents = itemsCents + item.finalCents
      }
    }

    // payers.indexOf is -1 for someone who got nothing, so they get 0.
    const shareCents = taxShares[payers.indexOf(userId)] || 0

    return { userId, name, itemsCents, shareCents, totalCents: itemsCents + shareCents }
  })
}
