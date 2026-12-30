// A whole page with only a short message, such as "Loading..." or an error.
function PageMessage({ children }) {
  return (
    <main className="min-h-svh bg-brand p-6 text-lg text-white sm:p-10">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  )
}

export default PageMessage
