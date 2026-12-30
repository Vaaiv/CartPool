import { useState } from 'react'

// For buttons that ask the server to do something.
// It remembers if we are waiting, and the message if it went wrong.
export function useAction() {
  const [isBusy, setIsBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function run(action) {
    setIsBusy(true)
    setErrorMessage('')
    try {
      await action()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsBusy(false)
    }
  }

  return { isBusy, errorMessage, setErrorMessage, run }
}
