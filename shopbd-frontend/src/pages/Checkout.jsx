import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore, useAuthStore } from '../store/useStore'
import { orderAPI } from '../services/api'
import toast from 'react-hot-toast'

const DIVISIONS = ['Dhaka','Chattogram','Sylhet','Rajshahi','Khulna','Barisal','Rangpur','Mymensingh']
const DHAKA_AREAS = ['Dhanmondi','Gulshan','Mirpur','Uttara','Mohammadpur','Tejgaon','Motijheel','Wari','Lalbagh']

export default function Checkout() {
  const { items, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [placing, setPlacing] = useState(false)

  const [form, setForm] = useState({
    first_name: user?.name?.split(' ')[0] || '',
    last_name:  user?.name?.split(' ').slice(1).join(' ') || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: '', division: 'Dhaka', area: '', zip: ''
  })
  const [payment, setPayment] = useState('bkash')

  const total    = items.reduce((s,i) => s + i.product.sale_price * i.qty, 0)
  const shipping = total >= 500 ? 0 : 60
  const grand    = total + shipping

  function update(field, val) { setForm(f => ({...f, [field]: val})) }

  async function placeOrder() {
    if (!form.phone || !form.address || !form.area) { toast.error('Please fill all required fields'); return }
    setPlacing(true)
    try {
      const res = await orderAPI.place({
        items: items.map(i => ({ product_id: i.product.id, qty: i.qty, variant: i.variant })),
        shipping_address: form, payment_method: payment, total: grand
      })
      clearCart()
      const orderId = res.data.data?.id || 'ORD001'
      if (payment === 'ssl') { window.location.href = res.data.data?.payment_url; return }
      toast.success('Order placed successfully!')
      navigate(`/order-success/${orderId}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally { setPlacing(false) }
  }

  const PAYMENTS = [
    { id:'bkash',  label:'bKash',           color:'#E2136E', emoji:'💳', note:'Mobile banking payment' },
    { id:'nagad',  label:'Nagad',            color:'#EF4023', emoji:'📱', note:'Mobile banking payment' },
    { id:'ssl',    label:'Card / SSL',       color:'#0F3460', emoji:'💳', note:'Credit / Debit card' },
    { id:'cod',    label:'Cash on Delivery', color:'#27AE60', emoji:'💵', note:'Pay when you receive' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Steps */}
      <div className="flex items-center justify-center gap-3 mb-8">
        {[1,2,3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors
              ${step >= s ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
            <span className={`text-sm hidden sm:block ${step >= s ? 'text-primary font-medium' : 'text-gray-400'}`}>
              {['Shipping','Payment','Review'][s-1]}
            </span>
            {s < 3 && <span className="text-gray-300 text-sm">→</span>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">

          {/* Step 1: Shipping */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
              <h2 className="text-sm font-semibold">Shipping Address</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-500 mb-1 block">First Name *</label><input value={form.first_name} onChange={e=>update('first_name',e.target.value)} className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Last Name *</label><input value={form.last_name} onChange={e=>update('last_name',e.target.value)} className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Phone Number *</label><input value={form.phone} onChange={e=>update('phone',e.target.value)} placeholder="+880 1XXXXXXXXX" className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Email</label><input value={form.email} onChange={e=>update('email',e.target.value)} className="input-field"/></div>
              <div className="sm:col-span-2"><label className="text-xs text-gray-500 mb-1 block">Full Address *</label><input value={form.address} onChange={e=>update('address',e.target.value)} placeholder="House no., Road, Block..." className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Division *</label>
                <select value={form.division} onChange={e=>update('division',e.target.value)} className="select-field">
                  {DIVISIONS.map(d => <option key={d}>{d}</option>)}
                </select></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Area / Thana *</label>
                <select value={form.area} onChange={e=>update('area',e.target.value)} className="select-field">
                  <option value="">Select Area</option>
                  {DHAKA_AREAS.map(a => <option key={a}>{a}</option>)}
                </select></div>
            </div>
          </div>

          {/* Step 2: Payment */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
              <h2 className="text-sm font-semibold">Payment Method</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {PAYMENTS.map(pm => (
                <button key={pm.id} onClick={() => setPayment(pm.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${payment===pm.id ? 'border-primary bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <div className="w-12 h-8 rounded flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{background: pm.color}}>
                    {pm.label.split('/')[0].trim().slice(0,4)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{pm.label}</p>
                    <p className="text-xs text-gray-500">{pm.note}</p>
                  </div>
                  <div className={`ml-auto w-4 h-4 rounded-full border-2 flex-shrink-0 ${payment===pm.id ? 'border-primary bg-primary' : 'border-gray-300'}`}/>
                </button>
              ))}
            </div>
            {payment !== 'cod' && (
              <div className="mt-3 p-3 bg-amber-50 text-amber-700 rounded-lg text-xs">
                ℹ️ You will be redirected to {PAYMENTS.find(p=>p.id===payment)?.label} payment page after placing the order.
              </div>
            )}
          </div>

        </div>

        {/* Order Panel */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="text-sm font-semibold mb-3">Order Summary</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto mb-3">
              {items.map(i => (
                <div key={i.key} className="flex gap-2 items-start">
                  <img src={i.product.image} alt="" className="w-11 h-11 rounded-lg object-cover border border-gray-100 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-800 line-clamp-2 leading-tight">{i.product.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">×{i.qty}</p>
                  </div>
                  <p className="text-xs font-semibold text-accent flex-shrink-0">৳{(i.product.sale_price*i.qty).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>৳{total.toLocaleString()}</span></div>
              <div className="flex justify-between text-gray-500"><span>Shipping</span><span className={shipping===0?'text-green-600':''}>{shipping===0?'FREE':'৳'+shipping}</span></div>
              <div className="flex justify-between font-bold text-base pt-1.5 border-t border-gray-100">
                <span>Total</span><span className="text-accent">৳{grand.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <button onClick={placeOrder} disabled={placing}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-primary-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
            {placing ? 'Placing Order...' : `Place Order via ${PAYMENTS.find(p=>p.id===payment)?.label} →`}
          </button>
          <p className="text-center text-xs text-gray-400">🔒 SSL Secured | Your data is safe</p>
        </div>
      </div>
    </div>
  )
}
