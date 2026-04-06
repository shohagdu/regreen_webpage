import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminAPI, authAPI } from '../../services/api'
import { useAuthStore } from '../../store/useStore'
import toast from 'react-hot-toast'

/* ══════════════════════════════════════════════════════════════
   ADMIN LOGIN
══════════════════════════════════════════════════════════════ */
export function AdminLogin() {
  const [form, setForm] = useState({ email:'admin@shopbd.com', password:'password' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login({ ...form })
      if (res.data.user?.role !== 'admin') {
        toast.error('Access denied. Admin only.')
        return
      }
      setAuth(res.data.token, res.data.user)
      toast.success('Welcome, Admin!')
      navigate('/admin')
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.response?.data?.errors?.email?.[0]
        || 'Login failed'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Shop<span className="text-accent">BD</span></h1>
          <p className="text-muted text-sm mt-1">Admin Panel Login</p>
        </div>
        <div className="bg-white rounded-2xl p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Email</label>
              <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="input-field" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Password</label>
              <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="input-field" />
            </div>
            <button type="submit" disabled={loading} className="btn-accent w-full py-3 font-semibold disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   ORDERS
══════════════════════════════════════════════════════════════ */
const DEMO_ORDERS = Array.from({length:15},(_,i)=>({
  id:`ORD-${2601-i}`,customer:['Mohammad Rahman','Nusrat Jahan','Karim Ahmed','Fatima Khatun','Rakib Hossain'][i%5],
  items:Math.floor(Math.random()*5)+1, total:Math.floor(Math.random()*30000)+500,
  payment:['bKash','Nagad','COD','SSL Card'][i%4],
  status:['Processing','Delivered','Pending','Cancelled','Shipped'][i%5],
  date:['Apr 2','Apr 1','Apr 1','Mar 31','Mar 30'][i%5]
}))
const STATUS_STYLE = {Processing:'badge-blue',Delivered:'badge-green',Pending:'badge-yellow',Cancelled:'badge-red',Shipped:'badge-blue'}
const ALL_STATUSES = ['Pending','Processing','Shipped','Delivered','Cancelled']

export function AdminOrders() {
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const orders = DEMO_ORDERS.filter(o =>
    (filter==='All' || o.status===filter) &&
    (o.customer.toLowerCase().includes(search.toLowerCase()) || o.id.includes(search))
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <h1 className="text-base font-semibold text-gray-800">Orders</h1>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by order ID or customer..." className="input-field sm:w-64 sm:ml-auto" />
      </div>
      <div className="flex gap-2 flex-wrap">
        {['All',...ALL_STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${filter===s?'bg-primary text-white border-primary':'border-gray-200 text-gray-600 hover:border-gray-300'}`}>{s}</button>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['Order ID','Customer','Items','Total','Payment','Status','Date','Actions'].map(h=>(
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-primary font-medium text-xs">{o.id}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{o.customer}</td>
                  <td className="px-4 py-3 text-gray-500 text-center">{o.items}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">৳{o.total.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{o.payment}</td>
                  <td className="px-4 py-3"><span className={STATUS_STYLE[o.status]}>{o.status}</span></td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{o.date}</td>
                  <td className="px-4 py-3">
                    <select defaultValue={o.status} onChange={e => toast.success(`Status → ${e.target.value}`)}
                      className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 focus:outline-none">
                      {ALL_STATUSES.map(s=><option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   CUSTOMERS
══════════════════════════════════════════════════════════════ */
const DEMO_CUSTOMERS = Array.from({length:12},(_,i)=>({
  id:i+1, name:['Mohammad Rahman','Nusrat Jahan','Karim Ahmed','Fatima Khatun','Rakib Hossain','Sumaiya Begum','Arif Hossain','Parveen Akter','Zahir Uddin','Ritu Roy','Shamim Ahmed','Meher Naz'][i],
  email:[`user${i+1}@gmail.com`], phone:`+88 017${(10000000+i*1234567).toString().slice(0,8)}`,
  orders:Math.floor(Math.random()*12)+1, spent:Math.floor(Math.random()*80000)+500,
  joined:['Jan 2025','Feb 2025','Mar 2025','Apr 2025','May 2025','Jun 2025','Jul 2025','Aug 2025','Sep 2025','Oct 2025','Nov 2025','Dec 2025'][i],
  status: i%8===0 ? 'blocked' : 'active'
}))

export function AdminCustomers() {
  const [search, setSearch] = useState('')
  const customers = DEMO_CUSTOMERS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold text-gray-800">Customers ({customers.length})</h1>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search customers..." className="input-field w-56 ml-auto" />
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['Name','Phone','Orders','Total Spent','Joined','Status','Actions'].map(h=>(
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{c.name[0]}</div>
                      <div><p className="text-gray-800 font-medium text-xs">{c.name}</p><p className="text-gray-400 text-xs">{c.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.phone}</td>
                  <td className="px-4 py-3 text-center text-gray-700">{c.orders}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">৳{c.spent.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{c.joined}</td>
                  <td className="px-4 py-3"><span className={c.status==='active'?'badge-green':'badge-red'}>{c.status}</span></td>
                  <td className="px-4 py-3"><button onClick={()=>toast.success(`${c.status==='active'?'Blocked':'Unblocked'} ${c.name}`)} className={`text-xs hover:underline ${c.status==='active'?'text-red-500':'text-green-600'}`}>{c.status==='active'?'Block':'Unblock'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   CATEGORIES
══════════════════════════════════════════════════════════════ */
const DEMO_CATS = [
  {id:1,name:"Men's Fashion",slug:'mens-fashion',icon:'👔',products:124,status:'active'},
  {id:2,name:"Women's Fashion",slug:'womens-fashion',icon:'👗',products:98,status:'active'},
  {id:3,name:'Electronics',slug:'electronics',icon:'📱',products:245,status:'active'},
  {id:4,name:'Home & Living',slug:'home-living',icon:'🏠',products:87,status:'active'},
  {id:5,name:'Health & Beauty',slug:'health-beauty',icon:'🧴',products:156,status:'active'},
  {id:6,name:'Groceries',slug:'groceries',icon:'🛒',products:312,status:'active'},
  {id:7,name:'Sports & Outdoors',slug:'sports-outdoors',icon:'⚽',products:63,status:'active'},
  {id:8,name:'Mother & Baby',slug:'mother-baby',icon:'🍼',products:45,status:'inactive'},
]
const EMPTY_CAT = {name:'',slug:'',icon:'',status:'active'}

export function AdminCategories() {
  const [cats, setCats] = useState(DEMO_CATS)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_CAT)

  function save() {
    if (!form.name) { toast.error('Name is required'); return }
    if (editing) {
      setCats(c => c.map(x => x.id===editing.id ? {...x,...form} : x))
      toast.success('Category updated!')
    } else {
      setCats(c => [...c, {...form, id:Date.now(), products:0}])
      toast.success('Category created!')
    }
    setShowModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold text-gray-800">Categories ({cats.length})</h1>
        <button onClick={() => { setEditing(null); setForm(EMPTY_CAT); setShowModal(true) }} className="btn-primary ml-auto px-4">+ Add Category</button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map(c => (
          <div key={c.id} className="card p-4 flex items-center gap-3">
            <div className="text-3xl w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0">{c.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800">{c.name}</p>
              <p className="text-xs text-gray-400">{c.products} products</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={c.status==='active'?'badge-green':'badge-red'}>{c.status}</span>
              <button onClick={() => { setEditing(c); setForm({name:c.name,slug:c.slug,icon:c.icon,status:c.status}); setShowModal(true) }}
                className="text-xs text-blue-600 hover:underline">Edit</button>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h2 className="text-base font-semibold mb-4">{editing?'Edit':'Add'} Category</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Slug</label><input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Icon (Emoji)</label><input value={form.icon} onChange={e=>setForm({...form,icon:e.target.value})} className="input-field" placeholder="e.g. 📱"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Status</label>
                <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="select-field">
                  <option value="active">Active</option><option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={()=>setShowModal(false)} className="flex-1 btn-outline">Cancel</button>
                <button onClick={save} className="flex-1 btn-primary">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   COUPONS
══════════════════════════════════════════════════════════════ */
const DEMO_COUPONS = [
  {id:1,code:'SAVE20',type:'fixed',value:200,min_order:1000,uses:45,max_uses:100,expiry:'2026-06-30',status:'active'},
  {id:2,code:'FLAT15',type:'percent',value:15,min_order:500,uses:120,max_uses:500,expiry:'2026-05-31',status:'active'},
  {id:3,code:'NEWUSER',type:'fixed',value:100,min_order:300,uses:89,max_uses:200,expiry:'2026-12-31',status:'active'},
  {id:4,code:'SUMMER30',type:'percent',value:30,min_order:2000,uses:300,max_uses:300,expiry:'2026-04-01',status:'expired'},
]
const EMPTY_COUPON = {code:'',type:'fixed',value:'',min_order:'',max_uses:'',expiry:''}

export function AdminCoupons() {
  const [coupons, setCoupons] = useState(DEMO_COUPONS)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_COUPON)

  function save() {
    if (!form.code) { toast.error('Coupon code required'); return }
    setCoupons(c => [...c, {...form, id:Date.now(), uses:0, status:'active'}])
    toast.success('Coupon created!'); setShowModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold text-gray-800">Coupons</h1>
        <button onClick={() => { setForm(EMPTY_COUPON); setShowModal(true) }} className="btn-primary ml-auto px-4">+ Create Coupon</button>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['Code','Type','Value','Min Order','Uses','Expiry','Status','Actions'].map(h=>(
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {coupons.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono font-bold text-primary text-xs">{c.code}</td>
                  <td className="px-4 py-3 capitalize text-gray-600 text-xs">{c.type}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{c.type==='percent'?`${c.value}%`:`৳${c.value}`}</td>
                  <td className="px-4 py-3 text-gray-500">৳{c.min_order}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.uses}/{c.max_uses}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{c.expiry}</td>
                  <td className="px-4 py-3"><span className={c.status==='active'?'badge-green':'badge-red'}>{c.status}</span></td>
                  <td className="px-4 py-3"><button onClick={() => { setCoupons(x=>x.filter(x=>x.id!==c.id)); toast.success('Deleted') }} className="text-xs text-red-500 hover:underline">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h2 className="text-base font-semibold mb-4">Create Coupon</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Coupon Code *</label><input value={form.code} onChange={e=>setForm({...form,code:e.target.value.toUpperCase()})} className="input-field font-mono" placeholder="e.g. SAVE50"/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-gray-500 mb-1 block">Type</label>
                  <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="select-field">
                    <option value="fixed">Fixed (৳)</option><option value="percent">Percent (%)</option>
                  </select></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Value</label><input type="number" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} className="input-field"/></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Min Order (৳)</label><input type="number" value={form.min_order} onChange={e=>setForm({...form,min_order:e.target.value})} className="input-field"/></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Max Uses</label><input type="number" value={form.max_uses} onChange={e=>setForm({...form,max_uses:e.target.value})} className="input-field"/></div>
              </div>
              <div><label className="text-xs text-gray-500 mb-1 block">Expiry Date</label><input type="date" value={form.expiry} onChange={e=>setForm({...form,expiry:e.target.value})} className="input-field"/></div>
              <div className="flex gap-3 pt-2">
                <button onClick={()=>setShowModal(false)} className="flex-1 btn-outline">Cancel</button>
                <button onClick={save} className="flex-1 btn-primary">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   BANNERS
══════════════════════════════════════════════════════════════ */
const DEMO_BANNERS = [
  {id:1,title:'Summer Sale',position:'hero',link:'/category/electronics',status:'active',image:'https://placehold.co/800x300/0F3460/ADC8FF?text=Summer+Sale+Banner'},
  {id:2,title:'Fashion Week',position:'hero',link:'/category/fashion',status:'active',image:'https://placehold.co/800x300/E94560/FFFFFF?text=Fashion+Week+Banner'},
  {id:3,title:'Electronics Mega',position:'category',link:'/category/electronics',status:'inactive',image:'https://placehold.co/400x200/16213E/ADC8FF?text=Electronics+Banner'},
]

export function AdminBanners() {
  const [banners, setBanners] = useState(DEMO_BANNERS)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({title:'',position:'hero',link:'',status:'active'})

  function save() {
    setBanners(b => [...b, {...form, id:Date.now(), image:`https://placehold.co/800x300/0F3460/FFFFFF?text=${encodeURIComponent(form.title)}`}])
    toast.success('Banner created!'); setShowModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold text-gray-800">Banners & CMS</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary ml-auto px-4">+ Add Banner</button>
      </div>
      <div className="grid gap-4">
        {banners.map(b => (
          <div key={b.id} className="card p-4 flex gap-4 items-center">
            <img src={b.image} alt={b.title} className="w-40 h-20 object-cover rounded-lg flex-shrink-0 border border-gray-100" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800">{b.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">Position: {b.position} · Link: {b.link}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={b.status==='active'?'badge-green':'badge-red'}>{b.status}</span>
              <button onClick={() => { setBanners(x=>x.filter(x=>x.id!==b.id)); toast.success('Deleted') }} className="text-xs text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h2 className="text-base font-semibold mb-4">Add Banner</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-gray-500 mb-1 block">Title</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="input-field"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Position</label>
                <select value={form.position} onChange={e=>setForm({...form,position:e.target.value})} className="select-field">
                  <option value="hero">Hero Slider</option><option value="category">Category Banner</option><option value="popup">Popup</option>
                </select></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Link URL</label><input value={form.link} onChange={e=>setForm({...form,link:e.target.value})} className="input-field" placeholder="/category/electronics"/></div>
              <div><label className="text-xs text-gray-500 mb-1 block">Upload Image</label><input type="file" className="input-field text-xs py-1.5"/></div>
              <div className="flex gap-3 pt-2">
                <button onClick={()=>setShowModal(false)} className="flex-1 btn-outline">Cancel</button>
                <button onClick={save} className="flex-1 btn-primary">Save Banner</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   SETTINGS
══════════════════════════════════════════════════════════════ */
export function AdminSettings() {
  const [settings, setSettings] = useState({
    site_name:'ShopBD', site_email:'support@shopbd.com', phone:'+880 9613 444455',
    address:'Tejgaon, Dhaka-1208', currency:'BDT', tax_rate:'0',
    free_shipping_threshold:'500', dhaka_shipping:'60', outside_shipping:'120',
    bkash_enabled:true, nagad_enabled:true, ssl_enabled:true, cod_enabled:true,
    smtp_host:'smtp.mailtrap.io', smtp_port:'587', smtp_user:'', smtp_pass:'',
    maintenance:false,
  })
  function save(e) { e.preventDefault(); toast.success('Settings saved successfully!') }

  const Section = ({title, children}) => (
    <div className="card p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-700 border-b border-gray-100 pb-2">{title}</h2>
      {children}
    </div>
  )
  const Field = ({label, name, type='text', placeholder=''}) => (
    <div><label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
      <input type={type} value={settings[name]} onChange={e=>setSettings({...settings,[name]:e.target.value})} className="input-field" placeholder={placeholder}/></div>
  )
  const Toggle = ({label, name}) => (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-gray-700">{label}</span>
      <div className={`w-10 h-6 rounded-full transition-colors relative ${settings[name]?'bg-primary':'bg-gray-200'}`} onClick={()=>setSettings({...settings,[name]:!settings[name]})}>
        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${settings[name]?'translate-x-5':'translate-x-1'}`}/>
      </div>
    </label>
  )

  return (
    <form onSubmit={save} className="space-y-5 max-w-2xl">
      <h1 className="text-base font-semibold text-gray-800">Settings</h1>
      <Section title="General Settings">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Site Name" name="site_name" />
          <Field label="Support Email" name="site_email" type="email" />
          <Field label="Phone Number" name="phone" />
          <Field label="Currency" name="currency" />
        </div>
        <Field label="Address" name="address" />
        <Toggle label="Maintenance Mode" name="maintenance" />
      </Section>
      <Section title="Shipping Settings">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Free Shipping Above (৳)" name="free_shipping_threshold" type="number" />
          <Field label="Dhaka Delivery (৳)" name="dhaka_shipping" type="number" />
          <Field label="Outside Dhaka (৳)" name="outside_shipping" type="number" />
        </div>
      </Section>
      <Section title="Payment Methods">
        <div className="space-y-3">
          <Toggle label="bKash" name="bkash_enabled" />
          <Toggle label="Nagad" name="nagad_enabled" />
          <Toggle label="SSL Commerz (Card)" name="ssl_enabled" />
          <Toggle label="Cash on Delivery" name="cod_enabled" />
        </div>
      </Section>
      <Section title="Email (SMTP)">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="SMTP Host" name="smtp_host" />
          <Field label="SMTP Port" name="smtp_port" />
          <Field label="Username" name="smtp_user" />
          <Field label="Password" name="smtp_pass" type="password" />
        </div>
      </Section>
      <button type="submit" className="btn-primary px-8 py-2.5">Save All Settings</button>
    </form>
  )
}

export default AdminLogin
