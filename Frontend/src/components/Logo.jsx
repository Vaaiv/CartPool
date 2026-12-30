import CartIcon from './CartIcon.jsx'

// The CartPool name with its icon. It goes inside a link.
function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <CartIcon className="h-7 w-7" />
      CartPool
    </span>
  )
}

export default Logo
