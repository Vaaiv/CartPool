// Stops someone from guessing passwords again and again.
const MAX_ATTEMPTS = 5
const WAIT_MS = 15 * 60 * 1000

// email -> { count, resetsAt }. Kept in memory, so a server restart clears it.
const attempts = new Map()

// Counts this attempt. Returns false if there were too many already.
export function allowLoginAttempt(email) {
  const now = Date.now()

  // Forget old attempts so the list doesn't grow forever.
  for (const [savedEmail, attempt] of attempts) {
    if (attempt.resetsAt <= now) {
      attempts.delete(savedEmail)
    }
  }

  const attempt = attempts.get(email) ?? { count: 0, resetsAt: now + WAIT_MS }
  if (attempt.count >= MAX_ATTEMPTS) {
    return false
  }

  attempt.count += 1
  attempts.set(email, attempt)
  return true
}

// Called after a correct password.
export function clearLoginAttempts(email) {
  attempts.delete(email)
}
