import { Link } from 'react-router'
import LogOutButton from './LogOutButton.jsx'
import Logo from './Logo.jsx'
import Notifications from './Notifications.jsx'

// The bar at the top of every page that needs a login.
// "relative z-20" lets the notifications hang under it, on top of the page.
function MemberBar({ userName, onLogOut }) {
  return (
    <header className="relative z-20 flex flex-wrap items-center gap-x-6 gap-y-3 bg-brand px-6 py-3 text-white sm:px-10">
      <Link to="/carts" className="mr-auto">
        <Logo />
      </Link>
      <Notifications />
      <span className="wrap-anywhere">{userName}</span>
      <LogOutButton onLogOut={onLogOut} />
    </header>
  )
}

export default MemberBar
