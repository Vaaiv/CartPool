import { Link } from 'react-router'
import LogOutButton from './LogOutButton.jsx'
import Notifications from './Notifications.jsx'

// The bar at the top of every page that needs a login.
function MemberBar({ userName, onLogOut }) {
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-ink px-6 py-4 text-white sm:px-10">
      <Link to="/carts" className="mr-auto font-display text-3xl">
        CartPool
      </Link>
      <Notifications />
      <span className="wrap-anywhere">{userName}</span>
      <LogOutButton onLogOut={onLogOut} />
    </header>
  )
}

export default MemberBar
