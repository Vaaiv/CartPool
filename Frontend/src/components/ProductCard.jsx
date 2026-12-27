import { formatPrice } from '../utils/formatPrice.js'

function ProductCard({ product, addToCart }) {
  return (
    <div className="flex flex-col rounded border border-gray-200 p-3">
      {product.image ? (
        <img
          src={product.image}
          alt=""
          className="h-40 w-full rounded object-contain"
        />
      ) : (
        <div className="flex h-40 items-center justify-center rounded bg-gray-100 text-sm text-gray-600">
          No image yet
        </div>
      )}
      <h2 className="mt-2 font-medium">{product.name}</h2>
      <p className="text-sm text-gray-600">{product.size}</p>
      <p className="mt-1 mb-3 font-bold">{formatPrice(product.priceCents)}</p>

      <button
        type="button"
        disabled={!product.inStock}
        onClick={() => addToCart(product)}
        className="mt-auto rounded bg-green-700 p-2 font-medium text-white disabled:bg-gray-200 disabled:text-gray-600"
      >
        {product.inStock ? 'Add' : 'Out of stock'}
      </button>
    </div>
  )
}

export default ProductCard
