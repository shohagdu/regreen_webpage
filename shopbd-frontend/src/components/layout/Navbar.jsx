import { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore, useCartStore, useWishlistStore } from '../../store/useStore'
import { productAPI, categoryAPI } from '../../services/api'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { token, user, logout } = useAuthStore()
  const { count } = useCartStore()
  const { items: wishlist } = useWishlistStore()

  const [search, setSearch]             = useState('')
  const [suggestions, setSuggestions]   = useState([])
  const [showSug, setShowSug]           = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showCatMenu, setShowCatMenu]   = useState(false)
  const [mobileOpen, setMobileOpen]     = useState(false)

  // scroll hide / show
  const [visible, setVisible]   = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const lastY = useRef(0)

  const navigate  = useNavigate()
  const location  = useLocation()
  const searchRef = useRef()

  /* ── scroll behaviour ──────────────────────────────────── */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 10)
      if (y < 60) { setVisible(true); lastY.current = y; return }
      setVisible(y < lastY.current)   // hide going down, show going up
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── close on route change ─────────────────────────────── */
  useEffect(() => {
    setMobileOpen(false)
    setShowUserMenu(false)
    setShowCatMenu(false)
  }, [location.pathname])

  /* ── categories ────────────────────────────────────────── */
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.list().then(r => r.data.data),
  })

  /* ── search ────────────────────────────────────────────── */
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
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* ── Top promo strip ──────────────────────────────── */}
      <div className="bg-[#0A1929] text-[#90B4E0] text-xs py-1.5 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E94560] animate-pulse" />
            Free delivery above <strong className="text-white ml-1">৳500</strong>
            <span className="mx-2 text-white/20">|</span>
            Code <strong className="text-[#E94560] mx-1">SAVE20</strong> → ৳200 off
          </div>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              9 AM – 9 PM Daily
            </span>
            <a href="tel:+8809613444455" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
              +880 9613-444455
            </a>
            <Link to="/admin/login" className="hover:text-white transition-colors border-l border-white/10 pl-5">Seller Portal</Link>
          </div>
        </div>
      </div>

      {/* ── Main bar ─────────────────────────────────────── */}
      <div className={`transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-xl border-b border-gray-100'
          : 'bg-white shadow-md'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>}
            </svg>
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E94560] to-[#C4303F] flex items-center justify-center shadow-md shadow-red-200 group-hover:shadow-red-300 group-hover:scale-105 transition-all">
              <span className="text-white font-black text-base leading-none">S</span>
            </div>
            <div className="leading-none">
              <span className="text-xl font-black text-[#0F3460] tracking-tight">Shop</span>
              <span className="text-xl font-black text-[#E94560] tracking-tight">BD</span>
            </div>
          </Link>

          {/* Categories button */}
          <div
            className="relative shrink-0 hidden md:block"
            onMouseEnter={() => setShowCatMenu(true)}
            onMouseLeave={() => setShowCatMenu(false)}
          >
            <button className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
              showCatMenu
                ? 'bg-[#0F3460] text-white shadow-lg shadow-blue-900/20'
                : 'bg-gray-100 text-gray-700 hover:bg-[#0F3460] hover:text-white hover:shadow-lg hover:shadow-blue-900/20'
            }`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7"/>
              </svg>
              Categories
              <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${showCatMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
              </svg>
            </button>

            {/* Category dropdown */}
            {showCatMenu && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                <div className="bg-gradient-to-r from-[#0F3460] to-[#16213E] px-4 py-3">
                  <p className="text-xs font-bold text-[#ADC8FF] uppercase tracking-widest">Shop by Category</p>
                </div>
                <div className="py-1.5">
                  {categories?.map(cat => (
                    <Link key={cat.id} to={`/category/${cat.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 group transition-colors"
                      onClick={() => setShowCatMenu(false)}>
                      <span className="w-8 h-8 bg-gray-50 group-hover:bg-blue-100 rounded-lg flex items-center justify-center text-base flex-shrink-0 transition-colors">{cat.icon || '📦'}</span>
                      <span className="text-sm font-medium text-gray-700 group-hover:text-[#0F3460] transition-colors flex-1">{cat.name}</span>
                      <svg className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#0F3460] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                      </svg>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 relative min-w-0" ref={searchRef}>
            <div className="flex items-center bg-gray-100 hover:bg-gray-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0F3460] rounded-xl overflow-hidden transition-all">
              <svg className="w-4 h-4 text-gray-400 ml-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                onFocus={() => suggestions.length && setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 200)}
                placeholder="Search products, brands..."
                className="flex-1 px-3 py-2.5 text-sm bg-transparent outline-none text-gray-800 placeholder-gray-400"
              />
              <button type="submit" className="h-full bg-[#E94560] hover:bg-[#C4303F] text-white text-sm font-bold px-5 py-2.5 transition-colors shrink-0">
                Search
              </button>
            </div>

            {/* Suggestions */}
            {showSug && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                <p className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Suggestions</p>
                {suggestions.map(p => (
                  <Link key={p.id} to={`/product/${p.slug}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors group">
                    <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-100 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1 group-hover:text-[#0F3460]">{p.name}</p>
                      <p className="text-xs font-bold text-[#E94560] mt-0.5">৳{p.sale_price?.toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
                <button type="submit" className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#0F3460] bg-blue-50 hover:bg-blue-100 border-t border-gray-100 transition-colors">
                  See all results for "{search}" →
                </button>
              </div>
            )}
          </form>

          {/* Right icons */}
          <div className="flex items-center gap-1 shrink-0">

            {/* Wishlist */}
            <Link to="/account/wishlist" className="relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-gray-600 hover:text-[#E94560] hover:bg-red-50 transition-all group">
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
              </svg>
              <span className="text-[10px] font-medium hidden sm:block">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#E94560] text-white text-[9px] min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-gray-600 hover:text-[#0F3460] hover:bg-blue-50 transition-all group">
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/>
              </svg>
              <span className="text-[10px] font-medium hidden sm:block">Cart</span>
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#E94560] text-white text-[9px] min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center font-bold">
                  {count}
                </span>
              )}
            </Link>

            {/* Divider */}
            <div className="w-px h-8 bg-gray-200 mx-1 hidden sm:block" />

            {/* User / Login */}
            {token ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0F3460] to-[#16213E] text-white flex items-center justify-center text-sm font-bold shadow-md">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-gray-800 leading-tight">{user?.name?.split(' ')[0]}</p>
                    <p className="text-[10px] text-gray-400 leading-tight">My Account</p>
                  </div>
                  <svg className={`w-3.5 h-3.5 text-gray-400 hidden sm:block transition-transform ${showUserMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                    {/* header */}
                    <div className="px-4 py-3.5 bg-gradient-to-br from-[#0F3460] to-[#16213E] flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#E94560] text-white flex items-center justify-center font-black text-lg shadow-md">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                        <p className="text-[11px] text-[#ADC8FF] truncate">{user?.email}</p>
                      </div>
                    </div>
                    {/* links */}
                    <div className="py-1.5">
                      {[
                        { to: '/account/orders',   icon: '📦', label: 'My Orders'  },
                        { to: '/account/profile',  icon: '👤', label: 'Profile'    },
                        { to: '/account/wishlist', icon: '❤️', label: 'Wishlist'   },
                      ].map(item => (
                        <Link key={item.to} to={item.to}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0F3460] font-medium transition-colors"
                          onClick={() => setShowUserMenu(false)}>
                          <span className="text-base">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-gray-100">
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"
                  className="hidden sm:block text-sm font-semibold text-[#0F3460] hover:text-[#E94560] transition-colors px-3 py-2">
                  Login
                </Link>
                <Link to="/register"
                  className="text-sm font-bold text-white bg-[#E94560] hover:bg-[#C4303F] px-4 py-2 rounded-xl shadow-md shadow-red-200 hover:shadow-red-300 transition-all">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Category strip ───────────────────────────────── */}
      <div className={`hidden md:block border-b transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-gray-200'
          : 'bg-[#F8FAFF] border-gray-100'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center flex-wrap gap-0.5 py-0.5">
          {categories?.map(cat => (
            <Link key={cat.id} to={`/category/${cat.slug}`}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:text-[#0F3460] hover:bg-blue-50 rounded-lg whitespace-nowrap transition-all shrink-0">
              <span className="text-sm">{cat.icon}</span>
              {cat.name}
            </Link>
          ))}
          <Link to="/search"
            className="ml-auto shrink-0 flex items-center gap-1 px-4 py-2 text-xs font-bold text-[#E94560] hover:bg-red-50 rounded-lg whitespace-nowrap transition-colors">
            All Categories
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>
      </div>

      {/* ── Mobile slide-down menu ────────────────────────── */}
      <div className={`md:hidden bg-white border-t border-gray-100 shadow-xl overflow-hidden transition-all duration-300 ${
        mobileOpen ? 'max-h-[80vh] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="px-4 py-4 space-y-4 overflow-y-auto max-h-[80vh]">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Browse Categories</p>
          <div className="grid grid-cols-2 gap-2">
            {categories?.map(cat => (
              <Link key={cat.id} to={`/category/${cat.slug}`}
                className="flex items-center gap-2.5 px-3 py-2.5 bg-gray-50 rounded-xl text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-[#0F3460] transition-colors"
                onClick={() => setMobileOpen(false)}>
                <span className="text-lg">{cat.icon || '📦'}</span>
                <span className="truncate text-xs">{cat.name}</span>
              </Link>
            ))}
          </div>
          {!token && (
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <Link to="/login" onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 border-2 border-[#0F3460] text-[#0F3460] text-sm font-bold rounded-xl hover:bg-[#0F3460] hover:text-white transition-all">
                Login
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 bg-[#E94560] text-white text-sm font-bold rounded-xl hover:bg-[#C4303F] transition-colors">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}