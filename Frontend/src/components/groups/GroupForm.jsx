import { useState } from 'react'

// The shared look of the "Make a cart" and "Join a cart" forms.
// The text boxes come in as children.
function GroupForm({ title, text, buttonText, onSend, children }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    setIsSending(true)
    setErrorMessage('')

    try {
      await onSend()
    } catch (error) {
      setErrorMessage(error.message)
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="mt-2 mb-5 text-muted">{text}</p>

      <div className="space-y-5">{children}</div>

      {errorMessage !== '' && (
        <p role="alert" className="mt-3 font-semibold text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSending}
        className="button button-main mt-6 w-full py-3"
      >
        {isSending ? 'Please wait...' : buttonText}
      </button>
    </form>
  )
}

export default GroupForm
