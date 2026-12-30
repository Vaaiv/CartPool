// A simple line drawing of a shopping cart. It takes the color of the text around it.
function CartIcon({ className }) {
  return (
    <svg
      viewBox="0 0 23 22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M2 3h2.2l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h9a1.6 1.6 0 0 0 1.6-1.2L20.8 7H5" />
      <circle cx="9" cy="19.6" r="1.2" />
      <circle cx="16.5" cy="19.6" r="1.2" />
    </svg>
  )
}

export default CartIcon
