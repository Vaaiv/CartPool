import { useEffect, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router'
import BillPage from './BillPage.jsx'
import CartPage from './CartPage.jsx'
import { getGroup } from '../services/groupService.js'
import {
  buildWalmartLink,
  getQuantities,
  updateSentQuantities,
} from '../services/walmartLink.js'

// Everything inside one cart. It lives here because the cart page and
// the bill page both need the same items.
function GroupPage({ userName, onLogOut }) {
  // The number in the address: /carts/5 gives groupId "5".
  const { groupId } = useParams()
  const [group, setGroup] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  // Not saved in the database yet, so leaving this cart empties it.
  const [cart, setCart] = useState([])

  // What we already added to the Walmart cart, so we never add it twice.
  const [sentQuantities, setSentQuantities] = useState({})

  useEffect(() => {
    async function loadGroup() {
      try {
        setGroup(await getGroup(groupId))
      } catch (error) {
        setErrorMessage(error.message)
      }
    }

    loadGroup()
  }, [groupId])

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

  if (errorMessage !== '') {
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
            onLogOut={onLogOut}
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
