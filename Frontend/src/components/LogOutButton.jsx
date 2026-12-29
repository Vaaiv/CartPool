import { useState } from 'react'

function LogOutButton({ onLogOut }) {
  const [errorMessage, setErrorMessage] = useState('')

  async function handleClick() {
    setErrorMessage('')
    try {
      await onLogOut()
    } catch {
      setErrorMessage('Could not log out. Please try again.')
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" onClick={handleClick} className="underline">
        Log out
      </button>
      {errorMessage !== '' && <span role="alert">{errorMessage}</span>}
    </span>
  )
}

export default LogOutButton
