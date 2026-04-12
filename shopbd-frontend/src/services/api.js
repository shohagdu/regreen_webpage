import axios from 'axios'
import { useAuthStore } from '../store/useStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Accept': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  // Let the browser set Content-Type for FormData (includes boundary)
  // For all other requests default to JSON
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json'
  }
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) useAuthStore.getState().logout()
    return Promise.reject(err)
  }
)

export default api

/* ── Endpoints ─────────────────────────────────────────────────────────── */
export const authAPI = {
  login:    data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
  logout:   ()   => api.post('/auth/logout'),
  me:       ()   => api.get('/auth/me'),
}

export const productAPI = {
  list:     params => api.get('/products', { params }),
  detail:   slug   => api.get(`/products/${slug}`),
  featured: ()     => api.get('/products/featured'),
  flash:    ()     => api.get('/products/flash-sale'),
  search:   q      => api.get('/products/search', { params: { q } }),
}

export const categoryAPI = {
  list:   () => api.get('/categories'),
  detail: s  => api.get(`/categories/${s}`),
}

export const cartAPI = {
  get:     ()           => api.get('/cart'),
  add:     data         => api.post('/cart/add', data),
  update:  (id, data)   => api.put(`/cart/${id}`, data),
  remove:  id           => api.delete(`/cart/${id}`),
  clear:   ()           => api.delete('/cart/clear'),
  coupon:  code         => api.post('/cart/coupon', { code }),
}

export const orderAPI = {
  place:  data => api.post('/orders', data),
  list:   ()   => api.get('/orders'),
  detail: id   => api.get(`/orders/${id}`),
  track:  id   => api.get(`/orders/track/${id}`),
}

export const paymentAPI = {
  bkash:  data => api.post('/payment/bkash/init', data),
  nagad:  data => api.post('/payment/nagad/init', data),
  ssl:    data => api.post('/payment/ssl/init', data),
}

export const bannerAPI = {
  list: () => api.get('/banners'),
}

export const reviewAPI = {
  list:   productId => api.get(`/products/${productId}/reviews`),
  create: data      => api.post('/reviews', data),
}

/* ── Admin Endpoints ───────────────────────────────────────────────────── */
export const adminAPI = {
  dashboard: ()            => api.get('/admin/dashboard'),

  products:  (p)           => api.get('/admin/products', { params: p }),
  createProduct: data      => api.post('/admin/products', data),
  updateProduct: (id, d)   => api.put(`/admin/products/${id}`, d),
  deleteProduct: id        => api.delete(`/admin/products/${id}`),
  uploadImage:   (id, f, type = 'front') => { const fd = new FormData(); fd.append('image', f); fd.append('type', type); return api.post(`/admin/products/${id}/images`, fd) },

  categories:    ()        => api.get('/admin/categories'),
  createCat:     d         => api.post('/admin/categories', d),
  updateCat:     (id, d)   => api.put(`/admin/categories/${id}`, d),
  deleteCat:     id        => api.delete(`/admin/categories/${id}`),

  orders:        (p)       => api.get('/admin/orders', { params: p }),
  orderDetail:   id        => api.get(`/admin/orders/${id}`),
  updateStatus:  (id, s)   => api.put(`/admin/orders/${id}/status`, { status: s }),

  customers:     (p)       => api.get('/admin/customers', { params: p }),

  coupons:       ()        => api.get('/admin/coupons'),
  createCoupon:  d         => api.post('/admin/coupons', d),
  deleteCoupon:  id        => api.delete(`/admin/coupons/${id}`),

  banners:       ()        => api.get('/admin/banners'),
  createBanner:  d         => api.post('/admin/banners', d),
  deleteBanner:  id        => api.delete(`/admin/banners/${id}`),

  settings:      ()        => api.get('/admin/settings'),
  saveSettings:  d         => api.post('/admin/settings', d),
}
