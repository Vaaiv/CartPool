// Saves the most common groceries in Redis, so they are fast for everyone.
// Run it with: npm run warm
// Every word that is not saved yet uses 1 search of our SerpApi limit.
import 'dotenv/config'
import pool from '../db/pool.js'
import {
  closeCache,
  findPopularSearches,
  isCacheReady,
  readSearch,
} from '../services/searchCache.js'
import { searchWalmart } from '../services/walmartService.js'

// At most this many words per store, so one run can't use up the whole month.
const MAX_WORDS = 15

// Used until people have searched enough words themselves.
const COMMON_GROCERIES = [
  'milk', 'eggs', 'bread', 'bananas', 'chicken breast', 'rice', 'pasta', 'cheese',
  'butter', 'yogurt', 'apples', 'potatoes', 'onions', 'cereal', 'water',
]

async function warmStore(storeId) {
  // What people here really search comes first. A Set drops double words.
  const popular = await findPopularSearches(storeId, MAX_WORDS)
  const words = [...new Set([...popular, ...COMMON_GROCERIES])].slice(0, MAX_WORDS)

  // One at a time, to be polite to SerpApi.
  for (const word of words) {
    if (await readSearch(word, storeId)) {
      console.log(storeId, word, '- already saved')
      continue
    }
    const startedAt = Date.now()
    try {
      const { products } = await searchWalmart(word, storeId)
      console.log(storeId, word, '-', products.length, 'products in', Date.now() - startedAt, 'ms')
    } catch (error) {
      console.error(storeId, word, '- failed:', error.message)
    }
  }
}

// Give Redis a moment to connect.
for (let i = 0; i < 20 && !isCacheReady(); i++) {
  await new Promise((resolve) => setTimeout(resolve, 100))
}

if (isCacheReady()) {
  const result = await pool.query('SELECT DISTINCT store_id AS "storeId" FROM groups')
  for (const { storeId } of result.rows) {
    await warmStore(storeId)
  }
} else {
  // Without Redis nothing would be saved, and the searches would be wasted.
  console.error('Redis is not running. Start it with: docker compose up -d')
  process.exitCode = 1
}

closeCache()
await pool.end()
