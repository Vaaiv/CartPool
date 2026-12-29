// All product search goes through this function.
// It asks our own backend, which searches the Walmart store of this group's cart.
export async function searchProducts(query, groupId) {
  const searchText = query.trim()

  // Nothing typed, so there is nothing to ask the backend.
  if (searchText === '') {
    return []
  }

  // encodeURIComponent makes spaces and symbols like & safe in a link.
  const response = await fetch(
    '/api/products?query=' + encodeURIComponent(searchText) + '&groupId=' + groupId,
  )

  // fetch does not throw for errors like 502, so we check it ourselves.
  if (!response.ok) {
    throw new Error('Search failed with status ' + response.status)
  }

  const data = await response.json()
  return data.products
}
