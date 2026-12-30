import { Link } from 'react-router'

// One of the user's carts, drawn as a shopping cart. The whole shape is a link.
// It is made of boxes, not one picture, so it grows when the name is long.
function CartTile({ group }) {
  return (
    <Link
      to={'/carts/' + group.id}
      className="group relative block pl-9 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-basket"
    >
      {/* Handle: a bar that sticks out on the left, with a yellow grip */}
      <span aria-hidden="true" className="absolute top-0 left-3 h-2.5 w-8 bg-ink" />
      <span aria-hidden="true" className="absolute top-0 left-0 h-2.5 w-6 rounded-full bg-basket" />

      {/* Basket: clip-path cuts the corners, so the bottom is narrower than the top. */}
      <span className="block border-t-10 border-basket bg-ink px-9 pt-4 pb-5 [clip-path:polygon(0_0,100%_0,calc(100%-1.5rem)_100%,1.5rem_100%)] group-hover:bg-white group-hover:text-ink">
        <span className="block font-display text-3xl leading-[1.1] wrap-anywhere">
          {group.name}
        </span>
        <span className="mt-1 block">
          {group.memberCount} {group.memberCount === 1 ? 'person' : 'people'}
          {group.role === 'owner' && ', you are the owner'}
        </span>
      </span>

      {/* Frame and wheels */}
      <span aria-hidden="true" className="mx-6 mt-2 block h-1.5 rounded-full bg-ink" />
      <span aria-hidden="true" className="mx-10 mt-1 flex justify-between">
        <span className="h-6 w-6 rounded-full border-6 border-ink bg-basket" />
        <span className="h-6 w-6 rounded-full border-6 border-ink bg-basket" />
      </span>
    </Link>
  )
}

export default CartTile
