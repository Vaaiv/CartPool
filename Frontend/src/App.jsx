import { useEffect, useState } from 'react'
import { Navigate, Routes, Route } from 'react-router'
import MemberBar from './components/MemberBar.jsx'
import PageMessage from './components/PageMessage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import BillPage from './pages/BillPage.jsx'
import GroupPage from './pages/GroupPage.jsx'
import GroupsPage from './pages/GroupsPage.jsx'
import { getCurrentUser, logOut } from './services/authService.js'

function App() {
  // user lives here because every page needs it. It is null when nobody is logged in.
  const [user, setUser] = useState(null)
  const [isCheckingUser, setIsCheckingUser] = useState(true)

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

  async function handleLogOut() {
    await logOut()
    setUser(null)
  }

  // Shows a page only to people who are logged in, with the top bar above it.
  function membersOnly(page) {
    if (isCheckingUser) {
      return <PageMessage>Loading...</PageMessage>
    }
    if (!user) {
      return <Navigate to="/login" replace />
    }
    return (
      <>
        <MemberBar userName={userName} onLogOut={handleLogOut} />
        {page}
      </>
    )
  }

  // Sign up and log in are only for people who are not logged in yet.
  function guestsOnly(page) {
    return user ? <Navigate to="/carts" replace /> : page
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage isLoggedIn={user !== null} />} />
      <Route path="/signup" element={guestsOnly(<SignUpPage setUser={setUser} />)} />
      <Route path="/login" element={guestsOnly(<LoginPage setUser={setUser} />)} />
      <Route
        path="/carts"
        element={membersOnly(<GroupsPage />)}
      />
      <Route path="/carts/:groupId" element={membersOnly(<GroupPage />)} />
      <Route
        path="/carts/:groupId/orders/:orderId/bill"
        element={membersOnly(<BillPage />)}
      />
      {/* Any other address goes back to the landing page. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
