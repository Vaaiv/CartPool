import { formatPrice } from '../utils/formatPrice.js'

function ProductCard({ product, addToCart }) {
  return (
    <li className="flex flex-col bg-white p-4 text-ink">
      {product.image ? (
        <img src={product.image} alt="" className="h-36 w-full object-contain sm:h-40" />
      ) : (
        <div className="flex h-36 items-center justify-center bg-gray-100 text-sm text-gray-600 sm:h-40">
          No image yet
        </div>
      )}
      <p className="mt-3 font-display text-3xl tabular-nums">{formatPrice(product.priceCents)}</p>
      <h2 className="mt-1 mb-4 leading-snug wrap-anywhere">
        {product.name} <span className="text-gray-600">{product.size}</span>
      </h2>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => addToCart(product)}
        aria-label={(product.inStock ? 'Add ' : 'Out of stock: ') + product.name}
        className="pill pill-on-light mt-auto bg-ink px-4 py-3 text-white hover:bg-brand disabled:bg-gray-200 disabled:text-gray-600"
      >
        {product.inStock ? 'Add' : 'Out of stock'}
      </button>
    </li>
  )
}

export default ProductCard
