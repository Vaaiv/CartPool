import { useState } from 'react'
import { Navigate } from 'react-router'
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
}) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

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

  // No name yet? Go back to Home.
  if (userName === '') {
    return <Navigate to="/" replace />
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
      <p>Shopping as: {userName}</p>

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
