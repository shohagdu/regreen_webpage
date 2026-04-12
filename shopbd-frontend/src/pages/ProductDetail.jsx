import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productAPI } from '../services/api'
import { useCartStore, useWishlistStore } from '../store/useStore'
import toast from 'react-hot-toast'

const DEMO = {
  id:1, slug:'xiaomi-note-13', name:'Xiaomi Redmi Note 13 Pro 5G — 8GB RAM 256GB ROM',
  brand:'Xiaomi', category:'Electronics', price:28000, sale_price:22999, stock:12,
  rating:4.8, reviews_count:342,
  description:`The Xiaomi Redmi Note 13 Pro 5G features a stunning 6.67" AMOLED display with 120Hz refresh rate. Powered by the Snapdragon 7s Gen 2 processor with 8GB RAM for smooth multitasking. The 200MP main camera captures incredible detail. 5000mAh battery with 67W fast charging keeps you going all day.`,
  images:[
    'https://placehold.co/600x600/f0f4ff/0F3460?text=Front+View',
    'https://placehold.co/600x600/f0f4ff/0F3460?text=Back+View',
    'https://placehold.co/600x600/f0f4ff/0F3460?text=Side+View',
    'https://placehold.co/600x600/f0f4ff/0F3460?text=Camera+Detail',
  ],
  variants: [
    { type:'Storage', options:['128GB','256GB','512GB'] },
    { type:'Color', options:['Midnight Black','Ocean Blue','Aurora Purple'] },
  ],
  specs:[
    { label:'Display', value:'6.67" AMOLED, 120Hz' },
    { label:'Processor', value:'Snapdragon 7s Gen 2' },
    { label:'RAM', value:'8GB LPDDR5X' },
    { label:'Storage', value:'256GB UFS 2.2' },
    { label:'Camera', value:'200MP + 8MP + 2MP' },
    { label:'Battery', value:'5000mAh, 67W Fast Charge' },
    { label:'OS', value:'MIUI 14, Android 13' },
  ],
  reviews:[
    { id:1, name:'Mohammad Rahman', rating:5, date:'2 days ago', comment:'Excellent phone! Camera quality is outstanding and battery lasts all day.' },
    { id:2, name:'Nusrat Jahan', rating:4, date:'5 days ago', comment:'Great value for money. Performance is smooth. Very happy with the purchase.' },
    { id:3, name:'Karim Ahmed', rating:5, date:'1 week ago', comment:'Build quality is premium. Display is gorgeous. Highly recommend!' },
  ]
}

export default function ProductDetail() {
  const { slug } = useParams()
  const { addItem } = useCartStore()
  const { toggle, isWishlisted } = useWishlistStore()

  const [activeImg, setActiveImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [selected, setSelected] = useState({})

  const { data: product } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productAPI.detail(slug).then(r => r.data.data).catch(() => DEMO)
  })
  const p = product || DEMO

  // images from API are objects {url, type, ...}; DEMO images are plain strings
  const imageUrls = (() => {
    const imgs = p.images
    if (!imgs?.length) return p.image ? [p.image] : []
    if (typeof imgs[0] === 'string') return imgs
    // normalise relative /storage/... URLs to full backend URL
    return imgs.map(img => {
      const u = img.url || ''
      if (u.startsWith('http')) return u
      return `http://localhost:8000${u}`
    })
  })()

  const discount = p.price && p.sale_price ? Math.round((1 - p.sale_price / p.price) * 100) : 0

  function handleCart() {
    addItem(p, qty)
    toast.success('Added to cart!')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1 flex-wrap">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to={`/category/${(p.category?.slug ?? p.category)?.toLowerCase()}`} className="hover:text-primary">{p.category?.name ?? p.category}</Link>
        <span>/</span>
        <span className="text-gray-700 line-clamp-1">{p.name}</span>
      </nav>

      <div className="card overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Gallery */}
          <div className="p-6 border-r border-gray-100">
            <div className="bg-gray-50 rounded-xl h-72 flex items-center justify-center mb-3 overflow-hidden">
              <img src={imageUrls[activeImg] || p.image} alt={p.name} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {imageUrls.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-lg border-2 overflow-hidden flex-shrink-0 ${activeImg===i ? 'border-primary' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="p-6">
            <p className="text-xs text-blue-600 font-medium mb-1">{p.brand}</p>
            <h1 className="text-lg font-semibold text-gray-900 leading-snug mb-3">{p.name}</h1>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex text-amber-400">{'★'.repeat(Math.round(p.rating))}{'☆'.repeat(5-Math.round(p.rating))}</div>
              <span className="text-sm font-medium">{p.rating}</span>
              <span className="text-sm text-gray-500">({p.reviews_count} reviews)</span>
              {p.stock > 0 ? <span className="badge-green">In Stock ({p.stock} left)</span> : <span className="badge-red">Out of Stock</span>}
            </div>

            <div className="flex items-baseline gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
              <span className="text-2xl font-bold text-accent">৳{p.sale_price?.toLocaleString()}</span>
              {discount > 0 && <>
                <span className="text-sm text-gray-400 line-through">৳{p.price?.toLocaleString()}</span>
                <span className="badge-green text-sm px-2 py-1">Save ৳{(p.price-p.sale_price)?.toLocaleString()} ({discount}%)</span>
              </>}
            </div>

            {/* Variants */}
            {p.variants?.map(v => (
              <div key={v.type} className="mb-4">
                <p className="text-xs font-medium text-gray-600 mb-2">{v.type}</p>
                <div className="flex gap-2 flex-wrap">
                  {v.options.map(opt => (
                    <button key={opt} onClick={() => setSelected({...selected, [v.type]: opt})}
                      className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${selected[v.type]===opt ? 'border-primary text-primary bg-blue-50 font-medium' : 'border-gray-200 text-gray-700 hover:border-gray-400'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-5">
              <span className="text-sm text-gray-600">Quantity</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={() => setQty(Math.max(1,qty-1))} className="w-9 h-9 bg-gray-50 hover:bg-gray-100 font-medium text-lg flex items-center justify-center">−</button>
                <span className="w-12 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(p.stock,qty+1))} className="w-9 h-9 bg-gray-50 hover:bg-gray-100 font-medium text-lg flex items-center justify-center">+</button>
              </div>
            </div>

            <div className="flex gap-3 mb-5">
              <button onClick={handleCart} disabled={p.stock===0} className="flex-1 btn-primary disabled:opacity-40">Add to Cart</button>
              <Link to="/checkout" onClick={handleCart} className="flex-1 btn-accent text-center disabled:opacity-40">Buy Now</Link>
              <button onClick={() => toggle(p)} className={`w-10 h-10 rounded-lg border flex items-center justify-center text-lg transition-colors ${isWishlisted(p.id) ? 'bg-red-50 border-red-200 text-accent' : 'border-gray-200 text-gray-400 hover:text-accent'}`}>♥</button>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-xs text-gray-600">
              <div className="flex items-center gap-2"><span>🚚</span><span>Dhaka: ৳60 (2–3 days) | Outside: ৳120 (4–5 days)</span></div>
              <div className="flex items-center gap-2"><span>✅</span><span>12 Months Brand Warranty</span></div>
              <div className="flex items-center gap-2"><span>🔄</span><span>7-day easy return policy</span></div>
              <div className="flex items-center gap-2"><span>💳</span><span>bKash, Nagad, SSL Commerz, Cash on Delivery</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Specs */}
      <div className="card mt-6 p-6">
        <h2 className="section-title mb-4">Specifications</h2>
        <div className="grid md:grid-cols-2 gap-0 text-sm">
          {p.specs?.map((s,i) => (
            <div key={s.label} className={`flex py-2.5 px-3 ${i%2===0?'bg-gray-50':''} rounded`}>
              <span className="text-gray-500 w-36 flex-shrink-0">{s.label}</span>
              <span className="text-gray-800 font-medium">{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="card mt-6 p-6">
        <h2 className="section-title mb-4">Description</h2>
        <p className="text-sm text-gray-700 leading-relaxed">{p.description}</p>
      </div>

      {/* Reviews */}
      <div className="card mt-6 p-6">
        <h2 className="section-title mb-4">Customer Reviews ({p.reviews_count})</h2>
        <div className="space-y-4">
          {p.reviews?.map(r => (
            <div key={r.id} className="border-b border-gray-100 pb-4 last:border-0">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">{r.name[0]}</div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{r.name}</p>
                  <div className="flex items-center gap-2">
                    <div className="text-amber-400 text-xs">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                    <span className="text-xs text-gray-400">{r.date}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 ml-11">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
