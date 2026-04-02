// ── OrderSuccess ──────────────────────────────────────────────────────────
import { Link, useParams } from 'react-router-dom'

export function OrderSuccess() {
  const { id } = useParams()
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">🎉</div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h1>
      <p className="text-gray-500 mb-2">Your order <span className="font-semibold text-primary">#{id}</span> has been confirmed.</p>
      <p className="text-gray-500 text-sm mb-8">You'll receive a confirmation SMS and email shortly.</p>
      <div className="flex gap-3 justify-center">
        <Link to={`/track/${id}`} className="btn-outline">Track Order</Link>
        <Link to="/" className="btn-primary">Continue Shopping</Link>
      </div>
    </div>
  )
}

// ── OrderTracking ─────────────────────────────────────────────────────────
export function OrderTracking() {
  const { id } = useParams()
  const steps = [
    { label:'Order Placed',   done:true,  date:'Apr 2, 10:30 AM' },
    { label:'Processing',     done:true,  date:'Apr 2, 12:00 PM' },
    { label:'Shipped',        done:true,  date:'Apr 3, 9:00 AM'  },
    { label:'Out for Delivery',done:false, date:''               },
    { label:'Delivered',      done:false, date:''                },
  ]
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-lg font-semibold mb-6">Track Order #{id}</h1>
      <div className="card p-6">
        <div className="relative">
          {steps.map((s,i) => (
            <div key={s.label} className="flex gap-4 mb-6 last:mb-0">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${s.done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {s.done ? '✓' : i+1}
                </div>
                {i < steps.length-1 && <div className={`w-0.5 h-full mt-1 ${s.done ? 'bg-green-300' : 'bg-gray-200'}`} style={{minHeight:'24px'}}/>}
              </div>
              <div className="pt-1">
                <p className={`text-sm font-medium ${s.done ? 'text-gray-800' : 'text-gray-400'}`}>{s.label}</p>
                {s.date && <p className="text-xs text-gray-400 mt-0.5">{s.date}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Account Orders ────────────────────────────────────────────────────────
const DEMO_ORDERS = [
  { id:'ORD-2601', date:'Apr 2, 2026', items:3, total:25956, status:'Processing',  payment:'bKash' },
  { id:'ORD-2580', date:'Mar 20, 2026', items:1, total:7200, status:'Delivered',   payment:'COD' },
  { id:'ORD-2560', date:'Mar 5, 2026', items:2, total:3848, status:'Delivered',    payment:'Nagad' },
  { id:'ORD-2540', date:'Feb 18, 2026', items:1, total:549, status:'Cancelled',    payment:'bKash' },
]
const STATUS_STYLES = { Processing:'badge-blue', Delivered:'badge-green', Cancelled:'badge-red', Pending:'badge-yellow' }

export function AccountOrders() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="section-title mb-6">My Orders</h1>
      <div className="space-y-4">
        {DEMO_ORDERS.map(o => (
          <div key={o.id} className="card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <p className="text-sm font-semibold text-primary">#{o.id}</p>
                <span className={STATUS_STYLES[o.status]}>{o.status}</span>
              </div>
              <p className="text-xs text-gray-500">{o.date} · {o.items} items · {o.payment}</p>
            </div>
            <div className="text-right">
              <p className="text-base font-bold text-accent">৳{o.total.toLocaleString()}</p>
              <div className="flex gap-2 mt-1.5 justify-end">
                <Link to={`/track/${o.id}`} className="text-xs text-primary hover:underline">Track</Link>
                <Link to={`/track/${o.id}`} className="text-xs text-gray-500 hover:underline">Details</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Account Profile ───────────────────────────────────────────────────────
import { useState } from 'react'
import { useAuthStore } from '../store/useStore'
import toast from 'react-hot-toast'

export function AccountProfile() {
  const { user, updateUser } = useAuthStore()
  const [form, setForm] = useState({ name: user?.name||'', email: user?.email||'', phone: user?.phone||'' })
  function save(e) { e.preventDefault(); updateUser({...user,...form}); toast.success('Profile updated!') }
  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="section-title mb-6">My Profile</h1>
      <div className="card p-6">
        <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <form onSubmit={save} className="space-y-4">
          {[{label:'Full Name',key:'name',type:'text'},{label:'Email',key:'email',type:'email'},{label:'Phone',key:'phone',type:'tel'}].map(f => (
            <div key={f.key}>
              <label className="text-xs font-medium text-gray-600 mb-1 block">{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})} className="input-field" />
            </div>
          ))}
          <button type="submit" className="btn-primary w-full py-2.5">Save Changes</button>
        </form>
      </div>
    </div>
  )
}

// ── Wishlist ──────────────────────────────────────────────────────────────
import { useWishlistStore } from '../store/useStore'
import ProductCard from '../components/ui/ProductCard'

export function Wishlist() {
  const { items } = useWishlistStore()
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="section-title mb-6">My Wishlist ({items.length})</h1>
      {items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">♡</div>
          <p className="text-gray-500">Your wishlist is empty</p>
          <Link to="/" className="btn-primary inline-block mt-4">Shop Now</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}

// ── NotFound ──────────────────────────────────────────────────────────────
export function NotFound() {
  return (
    <div className="text-center py-24">
      <div className="text-6xl mb-4">404</div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h1>
      <p className="text-gray-500 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary">Go Home</Link>
    </div>
  )
}

export default OrderSuccess
