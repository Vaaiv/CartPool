// A whole page with only a short message, such as "Loading..." or an error.
function PageMessage({ children }) {
  return (
    <main className="p-6 sm:p-10">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  )
}

export default PageMessage
