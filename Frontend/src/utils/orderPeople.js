// Questions about the people in an open order. The server sends order.people.

// Not in this order: they said "Nothing for me", or it was sent without their items.
// The starter always takes part, because they place the order.
export function isLeftOut(person, order) {
  return (
    !person.hasItems && person.userId !== order.starterId && (person.isDone || order.isSent)
  )
}

// The few words we show behind a name.
export function getPersonStatus(person, order) {
  if (isLeftOut(person, order)) {
    return 'not in this order'
  }
  if (person.isDone) {
    return 'done'
  }
  // Items were sent and there is no time left to add more.
  if (order.isSent && !order.secondsLeft) {
    return 'in this order'
  }
  return person.hasItems ? 'still adding' : 'nothing added yet'
}

// The roommates we are waiting for. Not the user themselves,
// and not the starter, who decides when to order.
export function getWaitingFor(order) {
  return order.people.filter(
    (person) =>
      !person.isDone &&
      !person.isMe &&
      person.userId !== order.starterId &&
      !isLeftOut(person, order),
  )
}
