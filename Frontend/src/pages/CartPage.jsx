import { useState } from 'react'
import { Link } from 'react-router'
import GroupHeader from '../components/groups/GroupHeader.jsx'
import OrderBanner from '../components/orders/OrderBanner.jsx'
import StartOrderForm from '../components/orders/StartOrderForm.jsx'
import SearchBar from '../components/SearchBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SharedCart from '../components/SharedCart.jsx'
import { searchProducts } from '../services/productService.js'

function CartPage({
  group,
  itemError,
  addToCart,
  changeQuantity,
  removeFromCart,
  onStartOrder,
  onFinishOrder,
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
      const results = await searchProducts(query, group.id)
      setProducts(results)
    } catch {
      setProducts([])
      setErrorMessage('Search failed. Please try again.')
    } finally {
      // Runs whether the search worked or failed.
      setIsLoading(false)
    }
  }

  // Nothing to shop for until someone starts an order.
  if (!group.order) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <GroupHeader group={group} />
        <StartOrderForm onStart={onStartOrder} />
        {group.lastOrderId && (
          <Link
            to={'orders/' + group.lastOrderId + '/bill'}
            className="mt-6 inline-block text-lg underline"
          >
            See the last bill
          </Link>
        )}
      </main>
    )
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
      <GroupHeader group={group} />
      <OrderBanner order={group.order} onFinish={onFinishOrder} />

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          <div className="mt-4">{productArea}</div>
        </section>

        <SharedCart
          groupId={group.id}
          order={group.order}
          itemError={itemError}
          changeQuantity={changeQuantity}
          removeFromCart={removeFromCart}
        />
      </div>
    </main>
  )
}

export default CartPage
