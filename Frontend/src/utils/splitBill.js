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

// Works out what each person owes: their own items + a share of tax and fees.
// Items that did not arrive are free, and people who got nothing pay nothing.
export function splitBill(billItems, extraCents) {
  const receivedItems = billItems.filter((item) => item.received)

  // A Set keeps each name only once.
  const people = [...new Set(billItems.map((item) => item.addedBy))]
  const payers = [...new Set(receivedItems.map((item) => item.addedBy))]
  const extraShares = splitEqually(extraCents, payers.length)

  return people.map((name) => {
    let itemsCents = 0
    for (const item of receivedItems) {
      if (item.addedBy === name) {
        itemsCents = itemsCents + item.finalCents
      }
    }

    // payers.indexOf is -1 for someone who got nothing, so they get 0.
    const shareCents = extraShares[payers.indexOf(name)] || 0

    return { name, itemsCents, shareCents, totalCents: itemsCents + shareCents }
  })
}
