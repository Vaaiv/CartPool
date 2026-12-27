// Opens the Walmart cart without adding anything to it.
export const WALMART_CART_URL = 'https://www.walmart.com/cart'

// Total quantity for each walmartId, like { 10450114: 3 }.
export function getQuantities(cart) {
  const quantities = {}

  for (const item of cart) {
    if (item.walmartId) {
      const quantitySoFar = quantities[item.walmartId] || 0
      quantities[item.walmartId] = quantitySoFar + item.quantity
    }
  }
  return quantities
}

// Builds a link that adds items to the Walmart cart.
// Walmart adds them every time the link opens, so we leave out
// what we already sent. With nothing new, it just opens the cart.
export function buildWalmartLink(quantities, sentQuantities) {
  const parts = []

  for (const id of Object.keys(quantities)) {
    const newQuantity = quantities[id] - (sentQuantities[id] || 0)
    if (newQuantity > 0) {
      // Each part looks like ID_QTY.
      parts.push(id + '_' + newQuantity)
    }
  }

  if (parts.length === 0) {
    return WALMART_CART_URL
  }
  return 'https://www.walmart.com/sc/cart/addToCart?items=' + parts.join(',')
}

// Remembers the highest quantity sent for each item.
// Lowering a quantity here does not remove it from Walmart.
export function updateSentQuantities(quantities, sentQuantities) {
  const updated = { ...sentQuantities }

  for (const id of Object.keys(quantities)) {
    updated[id] = Math.max(quantities[id], sentQuantities[id] || 0)
  }
  return updated
}
