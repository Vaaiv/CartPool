// All product search goes through this function.
// It asks our own backend, which searches the Walmart store of this group's cart.
// Returns { products, isOld }. isOld means the prices were saved some hours ago.
// With mustBeFresh, the server gets today's prices, which is slower.
export async function searchProducts(query, groupId, mustBeFresh = false) {
  const searchText = query.trim()

  // Nothing typed, so there is nothing to ask the backend.
  if (searchText === '') {
    return { products: [], isOld: false }
  }

  // encodeURIComponent makes spaces and symbols like & safe in a link.
  const response = await fetch(
    '/api/products?query=' + encodeURIComponent(searchText) + '&groupId=' + groupId + (mustBeFresh ? '&fresh=1' : ''),
  )

  // fetch does not throw for errors like 502, so we check it ourselves.
  if (!response.ok) {
    throw new Error('Search failed with status ' + response.status)
  }

  return response.json()
}
