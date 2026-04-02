import { Link } from 'react-router-dom'
import { useCartStore, useWishlistStore } from '../../store/useStore'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const { addItem } = useCartStore()
  const { toggle, isWishlisted } = useWishlistStore()
  const discount = product.price && product.sale_price
    ? Math.round((1 - product.sale_price / product.price) * 100) : 0

  function handleAddToCart(e) {
    e.preventDefault()
    addItem(product, 1)
    toast.success(`${product.name.slice(0, 30)}... added to cart!`)
  }

  return (
    <Link to={`/product/${product.slug}`}
      className="card group hover:shadow-md transition-all duration-200 overflow-hidden block">
      <div className="relative overflow-hidden bg-gray-50 h-44">
        <img src={product.image || '/placeholder.jpg'} alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-accent text-white text-xs font-semibold px-2 py-0.5 rounded">
            {discount}% OFF
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white text-sm font-semibold">Out of Stock</span>
          </div>
        )}
        <button
          onClick={e => { e.preventDefault(); toggle(product) }}
          className={`absolute bottom-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm transition-colors
            ${isWishlisted(product.id) ? 'bg-accent text-white' : 'bg-white text-gray-400 hover:text-accent'}`}>
          ♥
        </button>
      </div>

      <div className="p-3">
        <p className="text-xs text-gray-500 mb-0.5">{product.brand}</p>
        <p className="text-sm text-gray-800 font-medium line-clamp-2 leading-snug mb-2">{product.name}</p>
        <div className="flex items-center gap-1 mb-2">
          <div className="flex text-amber-400 text-xs">{'★'.repeat(Math.round(product.rating || 0))}<span className="text-gray-300">{'★'.repeat(5 - Math.round(product.rating || 0))}</span></div>
          <span className="text-xs text-gray-400">({product.reviews_count || 0})</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-accent font-bold text-sm">৳{product.sale_price?.toLocaleString()}</span>
            {discount > 0 && <span className="text-gray-400 text-xs line-through ml-1.5">৳{product.price?.toLocaleString()}</span>}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="bg-primary text-white text-xs px-3 py-1.5 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            + Cart
          </button>
        </div>
      </div>
    </Link>
  )
}
