import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore, useCartStore, useWishlistStore } from '../../store/useStore'
import { productAPI, categoryAPI } from '../../services/api'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { token, user, logout } = useAuthStore()
  const { count } = useCartStore()
  const { items: wishlist } = useWishlistStore()
  const [search, setSearch] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSug, setShowSug] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showCatMenu, setShowCatMenu] = useState(false)
  const navigate = useNavigate()
  const searchRef = useRef()

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: () => categoryAPI.list().then(r => r.data.data) })

  useEffect(() => {
    if (search.length < 2) { setSuggestions([]); return }
    const t = setTimeout(async () => {
      try {
        const res = await productAPI.search(search)
        setSuggestions(res.data.data?.slice(0, 6) || [])
        setShowSug(true)
      } catch { setSuggestions([]) }
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  function handleSearch(e) {
    e.preventDefault()
    if (!search.trim()) return
    navigate(`/search?q=${encodeURIComponent(search)}`)
    setShowSug(false)
  }

  function handleLogout() {
    logout()
    toast.success('Logged out')
    navigate('/')
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-primary shrink-0">
          Shop<span className="text-accent">BD</span>
        </Link>

        {/* Category Dropdown */}
        <div className="relative shrink-0 hidden md:block" onMouseEnter={() => setShowCatMenu(true)} onMouseLeave={() => setShowCatMenu(false)}>
          <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary font-medium py-2 px-3 border border-gray-200 rounded-lg">
            <span>☰</span> Categories
          </button>
          {showCatMenu && (
            <div className="absolute top-full left-0 bg-white shadow-xl border border-gray-100 rounded-xl w-56 py-2 z-50">
              {categories?.map(cat => (
                <Link key={cat.id} to={`/category/${cat.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm text-gray-700 hover:text-primary transition-colors"
                  onClick={() => setShowCatMenu(false)}>
                  <span className="text-base">{cat.icon || '📦'}</span> {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 relative max-w-xl" ref={searchRef}>
          <div className="flex border border-gray-200 rounded-lg overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={() => suggestions.length && setShowSug(true)}
              onBlur={() => setTimeout(() => setShowSug(false), 200)}
              placeholder="Search products, brands..."
              className="flex-1 px-4 py-2.5 text-sm outline-none"
            />
            <button type="submit" className="bg-primary text-white px-5 text-sm font-medium hover:bg-primary-dark transition-colors">
              Search
            </button>
          </div>
          {showSug && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white shadow-xl border border-gray-100 rounded-xl mt-1 z-50 overflow-hidden">
              {suggestions.map(p => (
                <Link key={p.id} to={`/product/${p.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm">
                  <img src={p.image} alt="" className="w-8 h-8 rounded object-cover" />
                  <div>
                    <div className="text-gray-800 font-medium line-clamp-1">{p.name}</div>
                    <div className="text-accent text-xs font-semibold">৳{p.sale_price?.toLocaleString()}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Wishlist */}
          <Link to="/account/wishlist" className="relative flex flex-col items-center text-gray-600 hover:text-primary p-2 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            <span className="text-xs mt-0.5 hidden sm:block">Wishlist</span>
            {wishlist.length > 0 && <span className="absolute top-1 right-1 bg-accent text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{wishlist.length}</span>}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="relative flex flex-col items-center text-gray-600 hover:text-primary p-2 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/></svg>
            <span className="text-xs mt-0.5 hidden sm:block">Cart</span>
            {count > 0 && <span className="absolute top-1 right-1 bg-accent text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{count}</span>}
          </Link>

          {/* User */}
          <div className="relative">
            {token ? (
              <>
                <button onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex flex-col items-center text-gray-600 hover:text-primary p-2 transition-colors">
                  <div className="w-7 h-7 bg-primary text-white rounded-full flex items-center justify-center text-xs font-semibold">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs mt-0.5 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full bg-white shadow-xl border border-gray-100 rounded-xl w-44 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <Link to="/account/orders"   className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setShowUserMenu(false)}>My Orders</Link>
                    <Link to="/account/profile"  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setShowUserMenu(false)}>Profile</Link>
                    <Link to="/account/wishlist" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setShowUserMenu(false)}>Wishlist</Link>
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100">Logout</button>
                  </div>
                )}
              </>
            ) : (
              <Link to="/login" className="flex flex-col items-center text-gray-600 hover:text-primary p-2 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0"/></svg>
                <span className="text-xs mt-0.5 hidden sm:block">Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Category nav bar */}
      <nav className="bg-primary hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto">
          {categories?.slice(0, 10).map(cat => (
            <Link key={cat.id} to={`/category/${cat.slug}`}
              className="text-muted text-xs py-2 px-4 hover:text-white hover:bg-navy whitespace-nowrap transition-colors flex-shrink-0">
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
