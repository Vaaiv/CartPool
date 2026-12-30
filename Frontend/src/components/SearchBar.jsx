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
        className="field min-w-0 flex-1"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="button button-main"
      >
        Search
      </button>
    </form>
  )
}

export default SearchBar
