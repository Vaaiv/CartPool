import { readSearch, saveSearch } from './searchCache.js'

const SERPAPI_URL = 'https://serpapi.com/search.json'
const TIMEOUT_MS = 20 * 1000 // 20 seconds. Some searches really take over 10.
const FRESH_MS = 6 * 60 * 60 * 1000 // 6 hours

// Searches that are waiting for Walmart right now.
const running = new Map()

// "Milk " and "milk" are the same search, so they share one saved result.
export function cleanQuery(query) {
  return query.trim().toLowerCase().replace(/\s+/g, ' ')
}

// Returns { products, isOld }. Saved results come back at once, even old ones.
// isOld tells the browser to ask again with mustBeFresh, to get today's prices.
// Throws an error if the search fails.
export async function searchWalmart(query, storeId, mustBeFresh = false) {
  const searchText = cleanQuery(query)
  const saved = await readSearch(searchText, storeId)
  const isOld = saved !== null && Date.now() - saved.savedAt > FRESH_MS

  if (saved && (!isOld || !mustBeFresh)) {
    return { products: saved.products, isOld }
  }

  // If two people search the same thing at once, both wait for one search.
  const key = storeId + ':' + searchText
  if (!running.has(key)) {
    const search = fetchAndSave(searchText, storeId).finally(() => running.delete(key))
    running.set(key, search)
  }
  return { products: await running.get(key), isOld: false }
}

async function fetchAndSave(query, storeId) {
  const products = await fetchFromWalmart(query, storeId)
  await saveSearch(query, storeId, products)
  return products
}

// The slow part: asks Walmart through SerpApi. Each call uses up our monthly limit.
async function fetchFromWalmart(query, storeId) {
  // URLSearchParams safely handles spaces and symbols like &.
  const params = new URLSearchParams({
    engine: 'walmart',
    query: query,
    store_id: storeId,
    api_key: process.env.SERPAPI_KEY,
  })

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
  return removeDuplicates(allProducts)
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
