// Stops someone from guessing passwords or invite codes again and again.
// key is whatever we count by, such as an email or a user id.
export function createLimiter(maxAttempts, waitMinutes) {
  const waitMs = waitMinutes * 60 * 1000

  // key -> { count, resetsAt }. Kept in memory, so a server restart clears it.
  const attempts = new Map()

  // Counts this attempt. Returns false if there were too many already.
  function allow(key) {
    const now = Date.now()

    // Forget old attempts so the list doesn't grow forever.
    for (const [savedKey, attempt] of attempts) {
      if (attempt.resetsAt <= now) {
        attempts.delete(savedKey)
      }
    }

    const attempt = attempts.get(key) ?? { count: 0, resetsAt: now + waitMs }
    if (attempt.count >= maxAttempts) {
      return false
    }

    attempt.count += 1
    attempts.set(key, attempt)
    return true
  }

  function clear(key) {
    attempts.delete(key)
  }

  return { allow, clear }
}
