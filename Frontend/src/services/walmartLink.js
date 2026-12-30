// Opens the Walmart cart without adding anything to it.
export const WALMART_CART_URL = 'https://www.walmart.com/cart'

// Builds a link that adds items to the Walmart cart.
// Two people can have the same product, so we add up the quantities first.
export function buildWalmartLink(items) {
  const quantities = new Map()
  for (const item of items) {
    quantities.set(item.walmartId, (quantities.get(item.walmartId) ?? 0) + item.quantity)
  }

  // Each part looks like ID_QTY.
  const parts = [...quantities].map(([walmartId, quantity]) => walmartId + '_' + quantity)
  return 'https://www.walmart.com/sc/cart/addToCart?items=' + parts.join(',')
}
