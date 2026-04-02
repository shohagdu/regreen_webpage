import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useStore'
import toast from 'react-hot-toast'

const MENU = [
  { section: 'Main' },
  { path:'/admin',            label:'Dashboard',     icon:'📊' },
  { section: 'Catalogue' },
  { path:'/admin/products',   label:'Products',      icon:'📦', badge: null },
  { path:'/admin/categories', label:'Categories',    icon:'📁' },
  { path:'/admin/banners',    label:'Banners & CMS', icon:'🖼️' },
  { section: 'Sales' },
  { path:'/admin/orders',     label:'Orders',        icon:'🛒', badge: '12' },
  { path:'/admin/customers',  label:'Customers',     icon:'👥' },
  { path:'/admin/coupons',    label:'Coupons',       icon:'🏷️' },
  { section: 'System' },
  { path:'/admin/settings',   label:'Settings',      icon:'⚙️' },
]

export default function AdminLayout() {
  const { pathname } = useLocation()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  function handleLogout() { logout(); toast.success('Logged out'); navigate('/admin/login') }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-14' : 'w-56'} bg-primary flex flex-col flex-shrink-0 transition-all duration-200 overflow-hidden`}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-navy">
          {!collapsed && <span className="text-white font-bold text-base">Shop<span className="text-accent">BD</span> Admin</span>}
          <button onClick={() => setCollapsed(!collapsed)} className="text-muted hover:text-white text-lg ml-auto">
            {collapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {MENU.map((item, i) => {
            if (item.section) return (
              !collapsed && <p key={i} className="text-xs uppercase tracking-wider text-blue-400/60 px-4 pt-4 pb-1">{item.section}</p>
            )
            const active = item.path === '/admin' ? pathname === '/admin' : pathname.startsWith(item.path)
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors relative
                  ${active ? 'bg-accent text-white' : 'text-muted hover:bg-navy hover:text-white'}`}>
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!collapsed && <span className="flex-1">{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">{item.badge}</span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className={`border-t border-navy px-4 py-3 flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <button onClick={handleLogout} className="text-muted text-xs hover:text-accent transition-colors">Logout</button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="text-sm text-gray-500 capitalize">
            {pathname === '/admin' ? 'Dashboard' : pathname.replace('/admin/','').replace(/-/g,' ')}
          </div>
          <div className="flex items-center gap-4">
            <button className="relative text-gray-500 hover:text-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"/></svg>
              <span className="absolute -top-1 -right-1 bg-accent text-white text-xs w-3.5 h-3.5 rounded-full flex items-center justify-center">3</span>
            </button>
            <Link to="/" target="_blank" className="text-xs text-gray-500 hover:text-primary border border-gray-200 px-3 py-1.5 rounded-lg">View Site →</Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
