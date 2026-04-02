import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartStore, useAuthStore } from '../store/useStore'
import { cartAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function Cart() {
  const { items, updateQty, removeItem, clearCart } = useCartStore()
  const { token } = useAuthStore()
  const navigate = useNavigate()
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(0)
  const [couponApplied, setCouponApplied] = useState('')
  const [applying, setApplying] = useState(false)

  const subtotal = items.reduce((s,i) => s + i.product.price * i.qty, 0)
  const total    = items.reduce((s,i) => s + i.product.sale_price * i.qty, 0)
  const savings  = subtotal - total
  const shipping = total >= 500 ? 0 : 60
  const grand    = total - discount + shipping

  async function applyCoupon() {
    if (!coupon.trim()) return
    setApplying(true)
    try {
      const res = await cartAPI.coupon(coupon)
      const disc = res.data.data?.discount || 0
      setDiscount(disc)
      setCouponApplied(coupon)
      toast.success(`Coupon applied! You save ৳${disc}`)
    } catch {
      toast.error('Invalid or expired coupon')
    } finally { setApplying(false) }
  }

  function handleCheckout() {
    if (!token) { toast.error('Please login to checkout'); navigate('/login?redirect=/checkout'); return }
    navigate('/checkout')
  }

  if (items.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-4">🛒</div>
      <h2 className="text-xl font-semibold text-gray-800 mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-6">Add some products to get started!</p>
      <Link to="/" className="btn-primary inline-block">Continue Shopping</Link>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-lg font-semibold text-gray-800 mb-6">Shopping Cart ({items.length} items)</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => {
            const p = item.product
            const disc = Math.round((1 - p.sale_price/p.price)*100)
            return (
              <div key={item.key} className="card p-4 flex gap-4">
                <Link to={`/product/${p.slug}`} className="w-20 h-20 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${p.slug}`} className="text-sm font-medium text-gray-800 hover:text-primary line-clamp-2 leading-snug">{p.name}</Link>
                  {item.variant && <p className="text-xs text-gray-500 mt-0.5">{Object.entries(item.variant).map(([k,v]) => `${k}: ${v}`).join(' | ')}</p>}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-accent font-bold text-sm">৳{p.sale_price?.toLocaleString()}</span>
                    {disc > 0 && <span className="text-gray-400 text-xs line-through">৳{p.price?.toLocaleString()}</span>}
                    {disc > 0 && <span className="badge-green">{disc}% off</span>}
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateQty(item.key, item.qty-1)} className="w-8 h-8 bg-gray-50 hover:bg-gray-100 text-lg flex items-center justify-center">−</button>
                      <span className="w-10 text-center text-sm font-medium">{item.qty}</span>
                      <button onClick={() => updateQty(item.key, item.qty+1)} className="w-8 h-8 bg-gray-50 hover:bg-gray-100 text-lg flex items-center justify-center">+</button>
                    </div>
                    <button onClick={() => removeItem(item.key)} className="text-xs text-red-500 hover:text-red-700">Remove</button>
                    <span className="text-xs text-gray-400">Save for later</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-800">৳{(p.sale_price * item.qty).toLocaleString()}</p>
                  <p className="text-xs text-gray-400 mt-0.5">×{item.qty}</p>
                </div>
              </div>
            )
          })}
          <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-700 mt-2">Clear Cart</button>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <p className="text-sm font-semibold mb-3">Apply Coupon</p>
            <div className="flex gap-2">
              <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Enter coupon code" className="input-field flex-1" />
              <button onClick={applyCoupon} disabled={applying} className="btn-primary px-4 whitespace-nowrap disabled:opacity-60">
                {applying ? '...' : 'Apply'}
              </button>
            </div>
            {couponApplied && <p className="text-xs text-green-600 mt-2">✅ Coupon "{couponApplied}" applied! Saving ৳{discount}</p>}
          </div>

          {/* Summary */}
          <div className="card p-4">
            <p className="text-sm font-semibold mb-4">Order Summary</p>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal ({items.length} items)</span><span>৳{total.toLocaleString()}</span></div>
              {savings > 0 && <div className="flex justify-between text-green-600"><span>Product Discount</span><span>-৳{savings.toLocaleString()}</span></div>}
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Coupon Discount</span><span>-৳{discount.toLocaleString()}</span></div>}
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={shipping===0?'text-green-600 font-medium':''}>{shipping===0?'FREE':'৳'+shipping}</span></div>
              {shipping > 0 && <p className="text-xs text-gray-400">Add ৳{(500-total)} more for free shipping</p>}
              <div className="border-t border-gray-100 pt-2.5 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-accent">৳{grand.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-accent w-full mt-4 py-3 text-sm font-semibold">
              Proceed to Checkout →
            </button>
            <p className="text-center text-xs text-gray-400 mt-2">🔒 Secure Checkout | bKash · Nagad · COD</p>
          </div>
        </div>
      </div>
    </div>
  )
}
