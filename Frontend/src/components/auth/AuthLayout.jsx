import { Link } from 'react-router'
import BasketArt from '../landing/BasketArt.jsx'
import SpeedLines from '../landing/SpeedLines.jsx'

// The shared look of the sign up and log in pages.
// The form itself comes in as children.
function AuthLayout({ title, errorMessage, isSending, buttonText, onSubmit, footer, children }) {
  function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    onSubmit()
  }

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-brand p-6 text-ink sm:p-10">
      <SpeedLines />
      <BasketArt className="absolute top-1/2 left-[-6%] hidden w-[min(58%,115vh)] -translate-y-1/2 lg:block" />

      <Link to="/" className="relative self-start font-display text-3xl text-white">
        CartPool
      </Link>

      <div className="relative flex grow items-center justify-center py-8 lg:justify-end lg:pr-[4%]">
        <div className="w-full max-w-md bg-white p-6 sm:p-10">
          <h1 className="font-display text-5xl leading-[1.05]">{title}</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {children}

            {errorMessage !== '' && (
              <p role="alert" className="font-semibold text-red-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSending}
              className="w-full rounded-full bg-ink px-8 py-4 text-lg font-semibold text-white hover:bg-brand focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-basket disabled:opacity-60"
            >
              {isSending ? 'Please wait...' : buttonText}
            </button>
          </form>

          <p className="mt-6">{footer}</p>
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
