const SERPAPI_URL = 'https://serpapi.com/search.json'
const TIMEOUT_MS = 10 * 1000 // 10 seconds
const CACHE_TIME_MS = 60 * 60 * 1000 // 1 hour

// Remembers recent searches. It is emptied when the server restarts.
const cache = new Map()

// Returns a list of products. Throws an error if the search fails.
export async function searchWalmart(query) {
  const storeId = process.env.WALMART_STORE_ID || ''

  // Prices differ by store, so the store is part of the key.
  const cacheKey = query.toLowerCase() + '|' + storeId
  const saved = cache.get(cacheKey)
  if (saved && Date.now() < saved.expiresAt) {
    return saved.products
  }

  // URLSearchParams safely handles spaces and symbols like &.
  const params = new URLSearchParams({
    engine: 'walmart',
    query: query,
    api_key: process.env.SERPAPI_KEY,
  })
  if (storeId) {
    params.set('store_id', storeId)
  }

  // Never log this URL, because it contains the API key.
  const response = await fetch(SERPAPI_URL + '?' + params, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error('SerpApi answered with status ' + response.status)
  }

  const data = await response.json()

  // A search with no results still has the status 'Success'.
  if (data.search_metadata?.status !== 'Success') {
    throw new Error('SerpApi did not finish the search')
  }

  const allProducts = (data.organic_results || [])
    .filter((item) => item.us_item_id && item.primary_offer?.offer_price > 0)
    .map(toProduct)
  const products = removeDuplicates(allProducts)

  cache.set(cacheKey, { products, expiresAt: Date.now() + CACHE_TIME_MS })
  return products
}

// SerpApi can list the same product twice. Keep only the first one.
function removeDuplicates(products) {
  const seenIds = new Set()

  return products.filter((product) => {
    if (seenIds.has(product.id)) {
      return false
    }
    seenIds.add(product.id)
    return true
  })
}

// Changes one SerpApi item into the product shape our frontend uses.
function toProduct(item) {
  const walmartId = String(item.us_item_id)

  return {
    id: walmartId,
    walmartId: walmartId,
    name: item.title,
    size: '', // Walmart puts the size inside the name.
    priceCents: Math.round(item.primary_offer.offer_price * 100),
    image: item.thumbnail || '',
    inStock: !item.out_of_stock,
  }
}
