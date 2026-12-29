import { getJson, postJson } from './api.js'

export async function signUp(displayName, email, password) {
  const result = await postJson('/api/auth/signup', { displayName, email, password })
  return result.user
}

export async function logIn(email, password) {
  const result = await postJson('/api/auth/login', { email, password })
  return result.user
}

export async function logOut() {
  await postJson('/api/auth/logout', {})
}

// Returns the logged-in user, or null if nobody is logged in.
export async function getCurrentUser() {
  try {
    const result = await getJson('/api/auth/me')
    return result.user
  } catch (error) {
    if (error.status === 401) {
      return null
    }
    throw error
  }
}
