import { useRef, useState } from 'react'
import GroupHeader from '../components/groups/GroupHeader.jsx'
import DoneAdding from '../components/orders/DoneAdding.jsx'
import MissingNotice from '../components/orders/MissingNotice.jsx'
import OrderBanner from '../components/orders/OrderBanner.jsx'
import PastCarts from '../components/orders/PastCarts.jsx'
import StartOrderForm from '../components/orders/StartOrderForm.jsx'
import TaxNeeded from '../components/orders/TaxNeeded.jsx'
import WalmartCheck from '../components/orders/WalmartCheck.jsx'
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
  onCancelOrder,
  onChange,
}) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const searchNumber = useRef(0)

  async function handleSearch(query) {
    // Every search gets a number. If a newer one starts, we ignore this one's answer.
    searchNumber.current += 1
    const thisSearch = searchNumber.current
    const isNewest = () => searchNumber.current === thisSearch

    setIsLoading(true)
    setIsUpdating(false)
    setErrorMessage('')
    // An empty search doesn't count as a search.
    setHasSearched(query.trim() !== '')

    let isOld = false
    try {
      const result = await searchProducts(query, group.id)
      if (isNewest()) {
        setProducts(result.products)
        isOld = result.isOld
      }
    } catch {
      if (isNewest()) {
        setProducts([])
        setErrorMessage('Search failed. Please try again.')
      }
    } finally {
      // Runs whether the search worked or failed.
      if (isNewest()) {
        setIsLoading(false)
      }
    }

    if (isOld) {
      updatePrices(query, isNewest)
    }
  }

  // We already show saved products. Now get today's price and stock for them.
  async function updatePrices(query, isNewest) {
    setIsUpdating(true)
    try {
      const { products: freshProducts } = await searchProducts(query, group.id, true)
      if (isNewest()) {
        // Keep the same order, so nothing jumps while someone is about to press Add.
        setProducts((shown) =>
          shown.map((product) => freshProducts.find((fresh) => fresh.id === product.id) ?? product),
        )
      }
    } catch {
      // Keep the saved prices. Walmart shows the final price anyway.
    } finally {
      if (isNewest()) {
        setIsUpdating(false)
      }
    }
  }

  // An order is only finished when the bill has its tax. Until then taxCents is null.
  const taxNeeded = group.pastOrders.filter((order) => order.taxCents === null)
  const pastCarts = group.pastOrders.filter((order) => order.taxCents !== null)

  // Nothing to shop for until someone starts a cart.
  if (!group.order) {
    return (
      <main className="p-6 sm:p-10">
        <div className="mx-auto max-w-6xl">
          <GroupHeader group={group} />
          <TaxNeeded orders={taxNeeded} />
          <StartOrderForm onStart={onStartOrder} />
          <PastCarts orders={pastCarts} />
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
            <div key={box} className="h-72 rounded-2xl bg-line/60 motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    )
  } else if (errorMessage !== '') {
    productArea = <p role="alert" className="font-semibold text-red-700">{errorMessage}</p>
  } else if (!hasSearched) {
    productArea = <p className="text-muted">Search for a product to start</p>
  } else if (products.length === 0) {
    productArea = <p className="text-muted">No products found. Try a shorter word, like milk.</p>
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
    <main className="p-6 sm:p-10">
      <div className="mx-auto max-w-6xl">
        <GroupHeader group={group} />
        <div className="mt-8">
          <OrderBanner order={group.order} onCancel={onCancelOrder} />
          <DoneAdding groupId={group.id} order={group.order} onChange={onChange} />
        </div>

        {group.order.isSent && group.order.isStarter && (
          <WalmartCheck groupId={group.id} order={group.order} onChange={onChange} />
        )}
        <MissingNotice groupId={group.id} order={group.order} onChange={onChange} />

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <section aria-label="Products" className="min-w-0">
            {group.order.canAdd ? (
              <SearchBar onSearch={handleSearch} isLoading={isLoading} />
            ) : (
              <p className="text-muted">
                This cart is being ordered, so nothing can be added right now.
              </p>
            )}
            <div className="mt-6">
              {group.order.canAdd && isUpdating && (
                <p role="status" className="mb-3 text-sm text-muted">
                  Checking today's prices...
                </p>
              )}
              {group.order.canAdd && productArea}

              {/* On a phone the cart is below the products, so keep a way to it in view. */}
              {group.order.items.length > 0 && (
                <a
                  href="#cart"
                  className="button button-main sticky bottom-4 mt-6 flex justify-between gap-4 py-3 shadow-lg lg:hidden"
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
            onChange={onChange}
          />
        </div>

        <TaxNeeded orders={taxNeeded} />
        <PastCarts orders={pastCarts} />
      </div>
    </main>
  )
}

export default CartPage
