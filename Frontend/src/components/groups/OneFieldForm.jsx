import { useState } from 'react'
import TextField from '../auth/TextField.jsx'

// A small form with one text box. "Make a cart" and "Join a cart" both use it.
// onSend gets the typed text. Extra settings go to the text box.
function OneFieldForm({ title, text, buttonText, className, onSend, ...fieldSettings }) {
  const [value, setValue] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    setIsSending(true)
    setErrorMessage('')

    try {
      await onSend(value)
    } catch (error) {
      setErrorMessage(error.message)
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={'p-6 text-ink sm:p-8 ' + className}>
      <h2 className="font-display text-4xl leading-[1.05]">{title}</h2>
      <p className="mt-2 mb-5">{text}</p>

      <TextField value={value} setValue={setValue} {...fieldSettings} />

      {errorMessage !== '' && (
        <p role="alert" className="mt-3 font-semibold text-red-800">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSending}
        className="mt-5 w-full rounded-full bg-ink px-8 py-4 text-lg font-semibold text-white hover:bg-brand focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
      >
        {isSending ? 'Please wait...' : buttonText}
      </button>
    </form>
  )
}

export default OneFieldForm
