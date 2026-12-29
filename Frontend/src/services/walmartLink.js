// Opens the Walmart cart without adding anything to it.
export const WALMART_CART_URL = 'https://www.walmart.com/cart'

// Builds a link that adds items to the Walmart cart.
// The server already left out what we sent before.
// With nothing new, the link just opens the cart.
export function buildWalmartLink(items) {
  if (items.length === 0) {
    return WALMART_CART_URL
  }

  // Each part looks like ID_QTY.
  const parts = items.map((item) => item.walmartId + '_' + item.quantity)
  return 'https://www.walmart.com/sc/cart/addToCart?items=' + parts.join(',')
}
