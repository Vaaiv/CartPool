import { useState } from 'react'

function SearchBar({ onSearch, isLoading }) {
  const [searchInput, setSearchInput] = useState('')

  function handleSubmit(event) {
    // Stop the browser from reloading the page when the form is sent.
    event.preventDefault()
    onSearch(searchInput)
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="flex gap-2">
      <input
        aria-label="Search products"
        placeholder="Search products, like milk"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="min-w-0 flex-1 rounded-full border-2 border-ink bg-white px-5 py-3 text-lg text-ink focus:outline-4 focus:outline-basket"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="pill bg-ink px-6 py-3 text-lg text-white hover:bg-basket hover:text-ink disabled:opacity-60"
      >
        Search
      </button>
    </form>
  )
}

export default SearchBar
