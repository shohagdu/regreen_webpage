import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Slider from 'react-slick'
import Countdown from 'react-countdown'
import { useQuery } from '@tanstack/react-query'
import { productAPI, categoryAPI, bannerAPI } from '../services/api'
import ProductCard from '../components/ui/ProductCard'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

const CATS = [
  { name: "Men's Fashion",  slug: 'mens-fashion',   icon: '👔' },
  { name: "Women's Fashion",slug: 'womens-fashion',  icon: '👗' },
  { name: 'Electronics',    slug: 'electronics',     icon: '📱' },
  { name: 'Home & Living',  slug: 'home-living',     icon: '🏠' },
  { name: 'Health & Beauty',slug: 'health-beauty',   icon: '🧴' },
  { name: 'Groceries',      slug: 'groceries',       icon: '🛒' },
  { name: 'Sports',         slug: 'sports-outdoors', icon: '⚽' },
  { name: 'Mother & Baby',  slug: 'mother-baby',     icon: '🍼' },
  { name: 'Watches & Bags', slug: 'watches-bags',    icon: '⌚' },
  { name: 'Automotives',    slug: 'automotives',     icon: '🚗' },
  { name: 'Computers',      slug: 'computers',       icon: '💻' },
  { name: 'TV & Appliances',slug: 'tv-appliances',   icon: '📺' },
]

const DEMO_BANNERS = [
  { id:1, image:'https://placehold.co/1200x400/0F3460/ADC8FF?text=Summer+Sale+—+Up+to+50%25+Off', link:'/category/electronics' },
  { id:2, image:'https://placehold.co/1200x400/E94560/FFFFFF?text=New+Arrivals+—+Women+Fashion', link:'/category/womens-fashion' },
  { id:3, image:'https://placehold.co/1200x400/16213E/ADC8FF?text=Electronics+Mega+Sale', link:'/category/electronics' },
]

const DEMO_PRODUCTS = Array.from({ length: 12 }, (_, i) => ({
  id: i+1, slug: `product-${i+1}`, name: ['Xiaomi Redmi Note 13 Pro 5G 256GB', 'Nike Air Max Running Shoes', 'JBL Tune 510BT Wireless', 'HP Laptop 15s Intel i5 512GB', 'Samsung Galaxy Tab A8', 'Sony WH-1000XM5 Headphone', 'Vaseline Body Lotion 400ml', 'Tefal Non-Stick Pan 28cm', 'Cotton Polo T-Shirt Men', 'Amazfit Bip 5 Smart Watch', 'Pran Mango Bar 14gm Pack', 'Nivea Men Face Wash 100ml'][i],
  price: [28000,5099,3999,65000,25000,38000,350,2800,799,9000,100,250][i],
  sale_price: [22999,3299,2799,52000,19999,29999,299,2100,549,7200,84,199][i],
  image: `https://placehold.co/300x300/f0f4ff/0F3460?text=Product+${i+1}`,
  rating: 4+Math.random(), reviews_count: Math.floor(Math.random()*300+10),
  stock: i === 3 ? 0 : Math.floor(Math.random()*50+3),
  brand: ['Xiaomi','Nike','JBL','HP','Samsung','Sony','Vaseline','Tefal','Uniqlo','Amazfit','Pran','Nivea'][i],
}))

const slickSettings = { dots: true, infinite: true, speed: 500, slidesToShow: 1, slidesToScroll: 1, autoplay: true, autoplaySpeed: 4000, arrows: false }

const CountdownRenderer = ({ hours, minutes, seconds }) => (
  <div className="flex gap-1.5">
    {[hours,minutes,seconds].map((v,i) => (
      <span key={i} className="bg-black/30 text-white text-xs font-bold px-2 py-0.5 rounded min-w-[28px] text-center">
        {String(v).padStart(2,'0')}
      </span>
    ))}
  </div>
)

export default function Home() {
  const flashEnd = new Date(Date.now() + 1000 * 60 * 60 * 3.5)

  const { data: featured } = useQuery({ queryKey: ['featured'], queryFn: () => productAPI.featured().then(r => r.data.data).catch(() => DEMO_PRODUCTS.slice(0,8)) })
  const { data: flash }    = useQuery({ queryKey: ['flash'],    queryFn: () => productAPI.flash().then(r => r.data.data).catch(() => DEMO_PRODUCTS.slice(0,6)) })
  const { data: banners }  = useQuery({ queryKey: ['banners'],  queryFn: () => bannerAPI.list().then(r => r.data.data).catch(() => DEMO_BANNERS) })

  const products = featured || DEMO_PRODUCTS.slice(0,8)
  const flashProducts = flash || DEMO_PRODUCTS.slice(4,10)
  const slides = banners || DEMO_BANNERS

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-8">

      {/* Hero Slider */}
      <div className="rounded-xl overflow-hidden">
        <Slider {...slickSettings}>
          {slides.map(b => (
            <Link key={b.id} to={b.link || '/'}>
              <img src={b.image} alt="Banner" className="w-full h-48 md:h-72 object-cover" />
            </Link>
          ))}
        </Slider>
      </div>

      {/* Trust Bar */}
      <div className="card p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon:'🚚', title:'Free Delivery', sub:'Orders above ৳500' },
          { icon:'✅', title:'Authentic Products', sub:'Brand warranty assured' },
          { icon:'💳', title:'Secure Payment', sub:'bKash, Nagad, Cards, COD' },
          { icon:'🔄', title:'Easy Returns', sub:'7-day return policy' },
        ].map(t => (
          <div key={t.title} className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-xl flex-shrink-0">{t.icon}</div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{t.title}</p>
              <p className="text-xs text-gray-500">{t.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Categories */}
      <section>
        <h2 className="section-title mb-4">Shop by Category</h2>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-3">
          {CATS.map(c => (
            <Link key={c.slug} to={`/category/${c.slug}`}
              className="card p-3 flex flex-col items-center text-center hover:border-primary hover:shadow-md transition-all group cursor-pointer">
              <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">{c.icon}</span>
              <span className="text-xs text-gray-600 leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Sale */}
      <section>
        <div className="bg-accent text-white px-4 py-2.5 rounded-t-xl flex items-center gap-4">
          <span className="font-bold text-sm">⚡ Flash Sale</span>
          <span className="text-xs opacity-80">Ends in:</span>
          <Countdown date={flashEnd} renderer={CountdownRenderer} />
          <Link to="/category/flash-sale" className="ml-auto text-xs opacity-80 hover:opacity-100">See All →</Link>
        </div>
        <div className="border border-accent/20 border-t-0 rounded-b-xl p-4 bg-white">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {flashProducts.slice(0,6).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title">Featured Products</h2>
          <Link to="/search" className="text-sm text-primary hover:underline font-medium">See All →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Banner */}
      <div className="rounded-xl overflow-hidden bg-primary p-8 flex items-center justify-between">
        <div>
          <p className="text-muted text-sm mb-1">Download the App</p>
          <h2 className="text-white text-2xl font-bold mb-2">Save More on App</h2>
          <p className="text-muted text-sm mb-4">Exclusive vouchers, free delivery & more!</p>
          <div className="flex gap-3">
            <a href="#" className="bg-white text-primary text-xs font-semibold px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors">🤖 Google Play</a>
            <a href="#" className="bg-white text-primary text-xs font-semibold px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors">🍎 App Store</a>
          </div>
        </div>
        <div className="hidden md:block text-7xl">📱</div>
      </div>

    </div>
  )
}
