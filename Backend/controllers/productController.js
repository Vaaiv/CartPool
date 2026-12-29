import { findStoreId } from '../services/groupService.js'
import { isGroupId } from '../utils/isGroupId.js'
import { searchWalmart } from '../services/walmartService.js'

const MAX_QUERY_LENGTH = 100

// Handles GET /api/products?query=milk&groupId=5
// The group decides which Walmart store we search.
export async function getProducts(req, res) {
  // A missing query is undefined, and a repeated one (?query=a&query=b) is an array.
  const query = typeof req.query.query === 'string' ? req.query.query.trim() : ''

  if (query === '') {
    return res.status(400).json({ error: 'Please enter something to search for.' })
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return res.status(400).json({ error: 'Search must be 100 characters or less.' })
  }

  const { groupId } = req.query
  const storeId = isGroupId(groupId) ? await findStoreId(groupId, req.user.id) : null
  if (!storeId) {
    return res.status(404).json({ error: "This cart doesn't exist, or you are not in it." })
  }

  if (!process.env.SERPAPI_KEY) {
    return res.status(500).json({ error: 'Server is missing its API key' })
  }

  try {
    const products = await searchWalmart(query, storeId)
    res.json({ products })
  } catch (error) {
    // The details stay in our terminal. The browser gets a simple message.
    console.error('Walmart search failed:', error.message)
    res.status(502).json({ error: 'Walmart search failed. Please try again.' })
  }
}
