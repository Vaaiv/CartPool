const GENERAL_ERROR = 'Something went wrong. Please try again.'

// Every call to our server goes through here, except product search.
// The browser saves and sends the login cookie by itself.
async function sendRequest(url, options) {
  const response = await fetch(url, options)

  // If the answer isn't JSON (for example, the server is off), use an empty object.
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(result.error ?? GENERAL_ERROR)
    error.status = response.status
    throw error
  }
  return result
}

export function getJson(url) {
  return sendRequest(url)
}

export function postJson(url, data) {
  return sendRequest(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}
