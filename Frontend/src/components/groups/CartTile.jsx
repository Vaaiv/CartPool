import { Link } from 'react-router'
import CartIcon from '../CartIcon.jsx'

// One of the user's carts. The whole card is a link.
function CartTile({ group }) {
  return (
    <Link to={'/carts/' + group.id} className="card flex items-center gap-4 p-4 hover:border-brand">
      <CartIcon className="h-9 w-9 shrink-0 text-brand" />
      <span className="min-w-0">
        <span className="block text-lg leading-snug font-bold wrap-anywhere">{group.name}</span>
        <span className="block text-muted">
          {group.memberCount} {group.memberCount === 1 ? 'person' : 'people'}
          {group.role === 'owner' && ', you are the owner'}
        </span>
      </span>
    </Link>
  )
}

export default CartTile
