import { useState } from 'react'
import { Link } from 'react-router'
import GroupHeader from '../components/groups/GroupHeader.jsx'
import OrderBanner from '../components/orders/OrderBanner.jsx'
import StartOrderForm from '../components/orders/StartOrderForm.jsx'
import SearchBar from '../components/SearchBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SharedCart from '../components/SharedCart.jsx'
import { searchProducts } from '../services/productService.js'
import { getTotalCents } from '../utils/cartTotals.js'
import { formatPrice } from '../utils/formatPrice.js'

// The product list and its loading boxes use the same columns.
const PRODUCT_GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3'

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
      <main className="min-h-svh bg-brand p-6 text-white sm:p-10">
        <div className="mx-auto max-w-6xl">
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
        </div>
      </main>
    )
  }

  // Decide what to show under the search bar.
  let productArea
  if (isLoading) {
    // Empty boxes in the shape of the products that are coming.
    productArea = (
      <div role="status">
        <span className="sr-only">Loading products</span>
        <div aria-hidden="true" className={PRODUCT_GRID}>
          {[1, 2, 3, 4, 5, 6].map((box) => (
            <div key={box} className="h-80 bg-white/25" />
          ))}
        </div>
      </div>
    )
  } else if (errorMessage !== '') {
    productArea = <p role="alert" className="bg-white p-4 font-semibold text-red-700">{errorMessage}</p>
  } else if (!hasSearched) {
    productArea = <p className="font-display text-4xl leading-[1.05]">Search for a product to start</p>
  } else if (products.length === 0) {
    productArea = <p className="text-lg">No products found. Try a shorter word, like milk.</p>
  } else {
    productArea = (
      <ul className={PRODUCT_GRID}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            addToCart={addToCart}
          />
        ))}
      </ul>
    )
  }

  return (
    <main className="min-h-svh bg-brand p-6 text-white sm:p-10">
      <div className="mx-auto max-w-6xl">
        <GroupHeader group={group} />
        <div className="mt-8">
          <OrderBanner order={group.order} onFinish={onFinishOrder} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section aria-label="Products" className="min-w-0">
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
            <div className="mt-6">
              {productArea}

              {/* On a phone the cart is below the products, so keep a way to it in view. */}
              {group.order.items.length > 0 && (
                <a
                  href="#cart"
                  className="pill sticky bottom-4 mt-6 flex justify-between gap-4 border-2 border-white bg-ink px-6 py-3 text-lg text-white lg:hidden"
                >
                  <span>See the cart</span>
                  <span className="tabular-nums">
                    {formatPrice(getTotalCents(group.order.items))}
                  </span>
                </a>
              )}
            </div>
          </section>

          <SharedCart
            groupId={group.id}
            order={group.order}
            itemError={itemError}
            changeQuantity={changeQuantity}
            removeFromCart={removeFromCart}
          />
        </div>
      </div>
    </main>
  )
}

export default CartPage
