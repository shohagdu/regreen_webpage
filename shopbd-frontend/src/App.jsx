import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useStore'
import PublicLayout  from './components/layout/PublicLayout'
import AdminLayout   from './admin/AdminLayout'

import Home            from './pages/Home'
import ProductListing  from './pages/ProductListing'
import ProductDetail   from './pages/ProductDetail'
import Cart            from './pages/Cart'
import Checkout        from './pages/Checkout'
import OrderTracking   from './pages/OrderTracking'
import OrderSuccess    from './pages/OrderSuccess'
import Login           from './pages/auth/Login'
import Register        from './pages/auth/Register'
import AccountOrders   from './pages/account/Orders'
import AccountProfile  from './pages/account/Profile'
import Wishlist        from './pages/account/Wishlist'
import NotFound        from './pages/NotFound'

import AdminDashboard  from './admin/pages/Dashboard'
import AdminProducts   from './admin/pages/Products'
import AdminOrders     from './admin/pages/Orders'
import AdminCustomers  from './admin/pages/Customers'
import AdminCategories from './admin/pages/Categories'
import AdminCoupons    from './admin/pages/Coupons'
import AdminBanners    from './admin/pages/Banners'
import AdminSettings   from './admin/pages/Settings'
import AdminLogin      from './admin/pages/AdminLogin'

function PrivateRoute({ children }) {
  const { token } = useAuthStore()
  return token ? children : <Navigate to="/login" replace />
}
function AdminRoute({ children }) {
  const { token, user } = useAuthStore()
  return token && user?.role === 'admin' ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/"                    element={<Home />} />
          <Route path="/category/:slug"      element={<ProductListing />} />
          <Route path="/search"              element={<ProductListing />} />
          <Route path="/product/:slug"       element={<ProductDetail />} />
          <Route path="/cart"                element={<Cart />} />
          <Route path="/checkout"            element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/order-success/:id"   element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
          <Route path="/track/:id"           element={<OrderTracking />} />
          <Route path="/account/orders"      element={<PrivateRoute><AccountOrders /></PrivateRoute>} />
          <Route path="/account/profile"     element={<PrivateRoute><AccountProfile /></PrivateRoute>} />
          <Route path="/account/wishlist"    element={<PrivateRoute><Wishlist /></PrivateRoute>} />
          <Route path="/login"               element={<Login />} />
          <Route path="/register"            element={<Register />} />
          <Route path="*"                    element={<NotFound />} />
        </Route>

        {/* Admin */}
        <Route path="/admin/login"           element={<AdminLogin />} />
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index                       element={<AdminDashboard />} />
          <Route path="products"             element={<AdminProducts />} />
          <Route path="orders"               element={<AdminOrders />} />
          <Route path="customers"            element={<AdminCustomers />} />
          <Route path="categories"           element={<AdminCategories />} />
          <Route path="coupons"              element={<AdminCoupons />} />
          <Route path="banners"              element={<AdminBanners />} />
          <Route path="settings"             element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
