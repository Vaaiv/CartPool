import { useEffect, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import BillPage from './BillPage.jsx'
import CartPage from './CartPage.jsx'
import { getGroup } from '../services/groupService.js'
import { finishOrder, startOrder } from '../services/orderService.js'
import {
  buildWalmartLink,
  getQuantities,
  updateSentQuantities,
} from '../services/walmartLink.js'

const CHECK_EVERY_MS = 10 * 1000

// The number in the address decides which cart we show: /carts/5 gives groupId "5".
// The key makes React start fresh when we go straight from one cart to another.
function GroupPage({ userName }) {
  const { groupId } = useParams()
  return <GroupContent key={groupId} groupId={groupId} userName={userName} />
}

// Everything inside one cart. It lives here because the cart page and
// the bill page both need the same items.
function GroupContent({ groupId, userName }) {
  const [group, setGroup] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  // Not saved in the database yet, so leaving this cart empties it.
  const [cart, setCart] = useState([])

  // The order these items belong to.
  const [cartOrderId, setCartOrderId] = useState(null)

  // What we already added to the Walmart cart, so we never add it twice.
  const [sentQuantities, setSentQuantities] = useState({})

  // Adding 1 makes the effect below load the cart again straight away.
  const [reloadCount, setReloadCount] = useState(0)

  // Load the cart now, and then every 10 seconds, to see new members and orders.
  useEffect(() => {
    let isCurrent = true

    async function loadGroup() {
      try {
        const newGroup = await getGroup(groupId)
        // Skip an old answer that arrives after a reload.
        if (isCurrent) {
          setGroup(newGroup)
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(error.message)
        }
      }
    }

    loadGroup()
    const timer = setInterval(loadGroup, CHECK_EVERY_MS)
    return () => {
      isCurrent = false
      clearInterval(timer)
    }
  }, [groupId, reloadCount])

  // A new order starts with an empty cart. After an order is finished we keep
  // the items until the next one starts, so the bill still works.
  const orderId = group?.order?.id
  if (orderId && orderId !== cartOrderId) {
    setCartOrderId(orderId)
    setCart([])
    setSentQuantities({})
  }

  async function handleStartOrder(name) {
    await startOrder(groupId, name)
    setReloadCount(reloadCount + 1)
  }

  async function handleFinishOrder() {
    await finishOrder(groupId, group.order.id)
    setReloadCount(reloadCount + 1)
  }

  // True only for my own row of this product, not a roommate's.
  function isMyItem(item, productId) {
    return item.productId === productId && item.addedBy === userName
  }

  function addToCart(product) {
    const alreadyAdded = cart.some((item) => isMyItem(item, product.id))

    if (alreadyAdded) {
      changeQuantity(product.id, 1)
    } else {
      const newItem = {
        productId: product.id,
        name: product.name,
        size: product.size,
        priceCents: product.priceCents,
        quantity: 1,
        addedBy: userName,
        walmartId: product.walmartId,
      }
      setCart([...cart, newItem])
    }
  }

  // change is 1 for the + button and -1 for the - button.
  function changeQuantity(productId, change) {
    const updatedCart = cart.map((item) => {
      if (isMyItem(item, productId)) {
        return { ...item, quantity: item.quantity + change }
      }
      return item
    })

    // Drop any item whose quantity reached 0.
    setCart(updatedCart.filter((item) => item.quantity > 0))
  }

  function removeFromCart(productId) {
    setCart(cart.filter((item) => !isMyItem(item, productId)))
  }

  // Returns false if the browser blocked the new tab.
  function openWalmart() {
    const quantities = getQuantities(cart)
    const link = buildWalmartLink(quantities, sentQuantities)

    const newTab = window.open(link, '_blank')
    if (!newTab) {
      return false
    }

    setSentQuantities(updateSentQuantities(quantities, sentQuantities))
    return true
  }

  // Once the cart is on the screen, a failed check doesn't hide it.
  if (!group && errorMessage !== '') {
    return (
      <main className="p-6">
        <p role="alert">{errorMessage}</p>
        <Link to="/carts" className="mt-4 inline-block underline">
          All my carts
        </Link>
      </main>
    )
  }

  if (!group) {
    return <p className="p-6">Loading...</p>
  }

  return (
    <Routes>
      <Route
        index
        element={
          <CartPage
            group={group}
            userName={userName}
            cart={cart}
            addToCart={addToCart}
            changeQuantity={changeQuantity}
            removeFromCart={removeFromCart}
            openWalmart={openWalmart}
            onStartOrder={handleStartOrder}
            onFinishOrder={handleFinishOrder}
          />
        }
      />
      <Route
        path="bill"
        element={<BillPage groupId={groupId} cart={cart} openWalmart={openWalmart} />}
      />
    </Routes>
  )
}

export default GroupPage
