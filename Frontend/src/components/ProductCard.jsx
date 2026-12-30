import { formatPrice } from '../utils/formatPrice.js'

function ProductCard({ product, addToCart }) {
  return (
    <li className="card flex flex-col p-4">
      {product.image ? (
        <img src={product.image} alt="" className="h-36 w-full object-contain sm:h-40" />
      ) : (
        <div className="flex h-36 items-center justify-center rounded-lg bg-canvas text-sm text-muted sm:h-40">
          No image yet
        </div>
      )}
      <p className="mt-4 text-xl font-bold tabular-nums">{formatPrice(product.priceCents)}</p>
      <h2 className="mt-1 mb-4 leading-snug wrap-anywhere">
        {product.name} <span className="text-muted">{product.size}</span>
      </h2>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => addToCart(product)}
        aria-label={(product.inStock ? 'Add ' : 'Out of stock: ') + product.name}
        className="button button-main mt-auto"
      >
        {product.inStock ? 'Add' : 'Out of stock'}
      </button>
    </li>
  )
}

export default ProductCard
