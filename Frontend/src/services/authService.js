const GENERAL_ERROR = 'Something went wrong. Please try again.'

// Sends the data to our server and returns its answer.
// The browser saves and sends the login cookie by itself.
async function postJson(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  // If the answer isn't JSON (for example, the server is off), use an empty object.
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(result.error ?? GENERAL_ERROR)
  }
  return result
}

export async function signUp(displayName, email, password) {
  const result = await postJson('/api/auth/signup', { displayName, email, password })
  return result.user
}

export async function logIn(email, password) {
  const result = await postJson('/api/auth/login', { email, password })
  return result.user
}

export async function logOut() {
  const response = await fetch('/api/auth/logout', { method: 'POST' })
  if (!response.ok) {
    throw new Error(GENERAL_ERROR)
  }
}

// Returns the logged-in user, or null if nobody is logged in.
export async function getCurrentUser() {
  const response = await fetch('/api/auth/me')
  if (response.status === 401) {
    return null
  }
  if (!response.ok) {
    throw new Error(GENERAL_ERROR)
  }
  const result = await response.json()
  return result.user
}
