import { Link } from 'react-router'
import Logo from '../Logo.jsx'

// The shared look of the sign up and log in pages.
// The form itself comes in as children.
function AuthLayout({ title, errorMessage, isSending, buttonText, onSubmit, footer, children }) {
  function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    onSubmit()
  }

  return (
    <main className="flex min-h-svh flex-col">
      <header className="bg-brand px-6 py-4 text-white sm:px-10">
        <Link to="/">
          <Logo />
        </Link>
      </header>

      <div className="flex grow items-start justify-center p-6 sm:items-center sm:p-10">
        <div className="card w-full max-w-md p-6 sm:p-9">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {children}

            {errorMessage !== '' && (
              <p role="alert" className="font-semibold text-red-700">
                {errorMessage}
              </p>
            )}

            <button type="submit" disabled={isSending} className="button button-main w-full py-3">
              {isSending ? 'Please wait...' : buttonText}
            </button>
          </form>

          <p className="mt-6">{footer}</p>
          <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
            CartPool never asks for your card or your Walmart password.
          </p>
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
