import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productAPI } from '../services/api'
import ProductCard from '../components/ui/ProductCard'

const DEMO_PRODUCTS = Array.from({ length: 20 }, (_, i) => ({
  id: i+1, slug: `product-${i+1}`,
  name: ['Xiaomi Redmi Note 13 Pro','Nike Air Max 270','JBL Tune 510BT','HP Pavilion Laptop','Samsung Tab A8','Sony WH-1000XM5','Vaseline Lotion','Tefal Pan 28cm','Polo T-Shirt','Amazfit Bip 5','Pran Mango Bar','Nivea Face Wash','Walton TV 43"','Singer Blender','RFL Shelf Set','Orion AC 1.5T','Meril Soap 150g','Bata Sandal Men','Lux Shampoo','Chaldal Rice 5kg'][i],
  price: [28000,5099,3999,65000,25000,38000,350,2800,799,9000,100,250,35000,3500,2200,42000,120,1200,350,650][i],
  sale_price: [22999,3299,2799,52000,19999,29999,299,2100,549,7200,84,199,29999,2999,1800,35000,99,999,280,550][i],
  image: `https://placehold.co/300x300/f0f4ff/0F3460?text=P${i+1}`,
  rating: 3.5+Math.random()*1.5, reviews_count: Math.floor(Math.random()*400+5),
  stock: i%7===0 ? 0 : Math.floor(Math.random()*50+1),
  brand: ['Xiaomi','Nike','JBL','HP','Samsung','Sony','Vaseline','Tefal','H&M','Amazfit','Pran','Nivea','Walton','Singer','RFL','Orion','Meril','Bata','Lux','Chaldal'][i],
}))

const BRANDS = ['Xiaomi','Samsung','Apple','HP','Nike','Sony','JBL','Pran','Walton','Bata']
const RATINGS = [4,3,2,1]
const SORTS = [
  { value:'popular',   label:'Most Popular' },
  { value:'newest',    label:'Newest First' },
  { value:'price_asc', label:'Price: Low to High' },
  { value:'price_desc',label:'Price: High to Low' },
  { value:'rating',    label:'Top Rated' },
]

export default function ProductListing() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const q = params.get('q') || ''

  const [filters, setFilters] = useState({ min_price:'', max_price:'', brands:[], rating:'', sort:'popular' })
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  const queryParams = { category: slug, q, page, ...filters, brands: filters.brands.join(',') }
  const { data, isLoading } = useQuery({
    queryKey: ['products', queryParams],
    queryFn: () => productAPI.list(queryParams).then(r => r.data).catch(() => ({ data: DEMO_PRODUCTS, meta: { last_page: 3, total: 60 } }))
  })

  const products = data?.data || DEMO_PRODUCTS
  const totalPages = data?.meta?.last_page || 3

  function toggleBrand(b) {
    setFilters(f => ({ ...f, brands: f.brands.includes(b) ? f.brands.filter(x=>x!==b) : [...f.brands, b] }))
    setPage(1)
  }

  function clearFilters() {
    setFilters({ min_price:'', max_price:'', brands:[], rating:'', sort:'popular' })
    setPage(1)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-800 capitalize">
            {q ? `Search: "${q}"` : slug?.replace(/-/g,' ') || 'All Products'}
          </h1>
          <p className="text-sm text-gray-500">{data?.meta?.total || products.length} products found</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="md:hidden btn-outline px-3 py-2 text-xs">
          ⚙️ Filters
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`w-56 flex-shrink-0 space-y-5 ${showFilters ? 'block' : 'hidden'} md:block`}>
          <div className="card p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold">Filters</h3>
              <button onClick={clearFilters} className="text-xs text-accent hover:underline">Clear All</button>
            </div>

            {/* Price Range */}
            <div className="mb-4">
              <p className="text-xs font-medium text-gray-600 mb-2">Price Range (৳)</p>
              <div className="flex gap-2">
                <input value={filters.min_price} onChange={e => setFilters(f=>({...f,min_price:e.target.value}))}
                  placeholder="Min" className="input-field text-xs py-1.5" />
                <input value={filters.max_price} onChange={e => setFilters(f=>({...f,max_price:e.target.value}))}
                  placeholder="Max" className="input-field text-xs py-1.5" />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[['0','1000'],['1000','5000'],['5000','15000'],['15000','50000']].map(([mn,mx]) => (
                  <button key={mn+mx} onClick={() => setFilters(f=>({...f,min_price:mn,max_price:mx}))}
                    className={`text-xs px-2 py-1 rounded border transition-colors ${filters.min_price===mn&&filters.max_price===mx ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>
                    {mn==='0'?'Under':''}৳{(+mx).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="mb-4">
              <p className="text-xs font-medium text-gray-600 mb-2">Brand</p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {BRANDS.map(b => (
                  <label key={b} className="flex items-center gap-2 cursor-pointer hover:text-primary">
                    <input type="checkbox" checked={filters.brands.includes(b)} onChange={() => toggleBrand(b)}
                      className="w-3.5 h-3.5 accent-primary" />
                    <span className="text-xs text-gray-700">{b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <p className="text-xs font-medium text-gray-600 mb-2">Minimum Rating</p>
              <div className="space-y-1.5">
                {RATINGS.map(r => (
                  <button key={r} onClick={() => setFilters(f=>({...f,rating:r}))}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded text-xs transition-colors ${filters.rating===r ? 'bg-primary text-white' : 'hover:bg-gray-50 text-gray-700'}`}>
                    <span className="text-amber-400">{'★'.repeat(r)}</span>
                    <span>& above</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1 min-w-0">
          {/* Sort Bar */}
          <div className="flex items-center justify-between mb-4 card p-3">
            <p className="text-xs text-gray-500 hidden sm:block">{products.length} products</p>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-gray-500">Sort by:</span>
              <select value={filters.sort} onChange={e => setFilters(f=>({...f,sort:e.target.value}))}
                className="select-field text-xs py-1.5 w-auto">
                {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array(8).fill(0).map((_,i) => (
                <div key={i} className="card h-64 animate-pulse">
                  <div className="h-40 bg-gray-100 rounded-t-xl" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No products found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your filters or search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">← Prev</button>
              {Array.from({length: Math.min(totalPages,5)}, (_,i) => i+1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-9 h-9 text-sm rounded-lg border transition-colors ${page===n ? 'bg-primary text-white border-primary' : 'border-gray-200 hover:bg-gray-50'}`}>{n}</button>
              ))}
              <button onClick={() => setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
