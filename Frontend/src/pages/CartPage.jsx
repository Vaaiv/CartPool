import { useState } from 'react'
import SearchBar from '../components/SearchBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SharedCart from '../components/SharedCart.jsx'
import { searchProducts } from '../services/productService.js'

function CartPage({
  userName,
  cart,
  addToCart,
  changeQuantity,
  removeFromCart,
  openWalmart,
  onLogOut,
}) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [logOutError, setLogOutError] = useState('')

  async function handleSearch(query) {
    setIsLoading(true)
    setErrorMessage('')
    // An empty search doesn't count as a search.
    setHasSearched(query.trim() !== '')

    try {
      const results = await searchProducts(query)
      setProducts(results)
    } catch {
      setProducts([])
      setErrorMessage('Search failed. Please try again.')
    } finally {
      // Runs whether the search worked or failed.
      setIsLoading(false)
    }
  }

  async function handleLogOut() {
    setLogOutError('')
    try {
      await onLogOut()
    } catch {
      setLogOutError('Could not log out. Please try again.')
    }
  }

  // Decide what to show under the search bar.
  let productArea
  if (isLoading) {
    productArea = <p>Loading...</p>
  } else if (errorMessage !== '') {
    productArea = <p role="alert" className="text-red-700">{errorMessage}</p>
  } else if (!hasSearched) {
    productArea = <p>Search for a product to start</p>
  } else if (products.length === 0) {
    productArea = <p>No products found</p>
  } else {
    productArea = (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            addToCart={addToCart}
          />
        ))}
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-bold">Shared cart</h1>
      <p>
        Shopping as: {userName}{' '}
        <button type="button" onClick={handleLogOut} className="ml-2 underline">
          Log out
        </button>
      </p>
      {logOutError !== '' && <p role="alert" className="text-red-700">{logOutError}</p>}

      <div className="grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          <div className="mt-4">{productArea}</div>
        </section>

        <SharedCart
          userName={userName}
          cart={cart}
          changeQuantity={changeQuantity}
          removeFromCart={removeFromCart}
          openWalmart={openWalmart}
        />
      </div>
    </main>
  )
}

export default CartPage
