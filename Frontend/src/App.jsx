import { useEffect, useState } from 'react'
import { Navigate, Routes, Route } from 'react-router'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import CartPage from './pages/CartPage.jsx'
import BillPage from './pages/BillPage.jsx'
import { getCurrentUser, logOut } from './services/authService.js'
import {
  buildWalmartLink,
  getQuantities,
  updateSentQuantities,
} from './services/walmartLink.js'

function App() {
  // These live here because more than one page needs them.
  // user is null when nobody is logged in.
  const [user, setUser] = useState(null)
  const [isCheckingUser, setIsCheckingUser] = useState(true)
  const [cart, setCart] = useState([])

  // What we already added to the Walmart cart, so we never add it twice.
  const [sentQuantities, setSentQuantities] = useState({})

  const userName = user ? user.displayName : ''

  // When the site opens, ask the server if we are still logged in.
  useEffect(() => {
    async function checkUser() {
      try {
        setUser(await getCurrentUser())
      } catch {
        // The server can't be reached, so act as if nobody is logged in.
        setUser(null)
      } finally {
        setIsCheckingUser(false)
      }
    }

    checkUser()
  }, [])

  // Also empties the cart, so the next person doesn't see it.
  async function handleLogOut() {
    await logOut()
    setUser(null)
    setCart([])
    setSentQuantities({})
  }

  // Shows a page only to people who are logged in.
  function membersOnly(page) {
    if (isCheckingUser) {
      return <p className="p-6">Loading...</p>
    }
    return user ? page : <Navigate to="/login" replace />
  }

  // Sign up and log in are only for people who are not logged in yet.
  function guestsOnly(page) {
    return user ? <Navigate to="/cart" replace /> : page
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

  return (
    <Routes>
      <Route path="/" element={<HomePage isLoggedIn={user !== null} />} />
      <Route path="/signup" element={guestsOnly(<SignUpPage setUser={setUser} />)} />
      <Route path="/login" element={guestsOnly(<LoginPage setUser={setUser} />)} />
      <Route
        path="/cart"
        element={membersOnly(
          <CartPage
            userName={userName}
            cart={cart}
            addToCart={addToCart}
            changeQuantity={changeQuantity}
            removeFromCart={removeFromCart}
            openWalmart={openWalmart}
            onLogOut={handleLogOut}
          />,
        )}
      />
      <Route
        path="/bill"
        element={membersOnly(<BillPage cart={cart} openWalmart={openWalmart} />)}
      />
    </Routes>
  )
}

export default App
