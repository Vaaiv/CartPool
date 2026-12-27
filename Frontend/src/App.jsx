import { useState } from 'react'
import { Routes, Route } from 'react-router'
import HomePage from './pages/HomePage.jsx'
import CartPage from './pages/CartPage.jsx'
import BillPage from './pages/BillPage.jsx'
import {
  buildWalmartLink,
  getQuantities,
  updateSentQuantities,
} from './services/walmartLink.js'

function App() {
  // These live here because more than one page needs them.
  const [userName, setUserName] = useState('')
  const [cart, setCart] = useState([])

  // What we already added to the Walmart cart, so we never add it twice.
  const [sentQuantities, setSentQuantities] = useState({})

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

  return (
    <Routes>
      <Route path="/" element={<HomePage setUserName={setUserName} />} />
      <Route
        path="/cart"
        element={
          <CartPage
            userName={userName}
            cart={cart}
            addToCart={addToCart}
            changeQuantity={changeQuantity}
            removeFromCart={removeFromCart}
            openWalmart={openWalmart}
          />
        }
      />
      <Route
        path="/bill"
        element={<BillPage cart={cart} openWalmart={openWalmart} />}
      />
    </Routes>
  )
}

export default App
