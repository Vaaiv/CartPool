import { createClient } from 'redis'

const KEEP_SECONDS = 7 * 24 * 60 * 60 // 7 days

// Redis keeps finished searches in memory, so they come back in a few milliseconds.
const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  // Fail straight away when Redis is off, instead of making the user wait for it.
  disableOfflineQueue: true,
  // Say hello every 4 minutes. Online Redis services can close quiet connections.
  pingInterval: 4 * 60 * 1000,
  socket: {
    connectTimeout: 5000,
    // Reconnect quickly at first, then wait longer each time, up to 10 seconds.
    reconnectStrategy: (tries) => Math.min(200 * 2 ** tries, 10 * 1000),
  },
})

// Say it once, not on every try.
let hasWarned = false
client.on('error', (error) => {
  if (!hasWarned) {
    console.error('Redis is not reachable. Search still works, but slower:', error.code || error.message)
    hasWarned = true
  }
})
client.on('ready', () => {
  hasWarned = false
})

// Nobody waits for this. Until it is connected, searches go to Walmart directly.
client.connect().catch(() => {})

// The store is part of the key, because prices differ by store.
function getKey(query, storeId) {
  return 'search:' + storeId + ':' + query
}

// Returns { products, savedAt }, or null if this search is not saved.
export async function readSearch(query, storeId) {
  try {
    const text = await client.get(getKey(query, storeId))
    return text ? JSON.parse(text) : null
  } catch {
    // A cache is only a shortcut. Without it we do the search the slow way.
    return null
  }
}

export async function saveSearch(query, storeId, products) {
  try {
    const text = JSON.stringify({ products, savedAt: Date.now() })
    // EX: Redis deletes it by itself after this many seconds.
    await client.set(getKey(query, storeId), text, { EX: KEEP_SECONDS })
  } catch {
    // Not saved, so the next search is slow again. Nothing else breaks.
  }
}

// Counts how often each word is searched in a store.
// A sorted set keeps the words in order of their count.
export async function countSearch(query, storeId) {
  try {
    await client.zIncrBy('popular:' + storeId, 1, query)
  } catch {
    // Missing one count doesn't matter.
  }
}

// The most searched words of a store, most popular first.
export async function findPopularSearches(storeId, limit) {
  return client.zRange('popular:' + storeId, 0, limit - 1, { REV: true })
}

// The warm-up script uses these two. The website never closes Redis.
export function isCacheReady() {
  return client.isReady
}

export function closeCache() {
  client.destroy()
}
