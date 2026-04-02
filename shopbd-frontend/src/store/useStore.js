import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/* ── Auth Store ───────────────────────────────────────────────────────── */
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null, user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      updateUser: (user) => set({ user }),
    }),
    { name: 'shopbd-auth' }
  )
)

/* ── Cart Store ───────────────────────────────────────────────────────── */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, qty = 1, variant = null) => {
        const key = `${product.id}-${variant?.id || 'default'}`
        const existing = get().items.find(i => i.key === key)
        if (existing) {
          set({ items: get().items.map(i =>
            i.key === key ? { ...i, qty: i.qty + qty } : i
          )})
        } else {
          set({ items: [...get().items, { key, product, qty, variant }] })
        }
      },

      updateQty: (key, qty) => {
        if (qty < 1) { get().removeItem(key); return }
        set({ items: get().items.map(i => i.key === key ? { ...i, qty } : i) })
      },

      removeItem: (key) => set({ items: get().items.filter(i => i.key !== key) }),

      clearCart: () => set({ items: [] }),

      get total()  { return get().items.reduce((s, i) => s + i.product.sale_price * i.qty, 0) },
      get count()  { return get().items.reduce((s, i) => s + i.qty, 0) },
      get subtotal(){ return get().items.reduce((s, i) => s + i.product.price * i.qty, 0) },
      get savings() { return get().subtotal - get().total },
    }),
    { name: 'shopbd-cart' }
  )
)

/* ── Wishlist Store ───────────────────────────────────────────────────── */
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],
      toggle: (product) => {
        const exists = get().items.find(i => i.id === product.id)
        exists
          ? set({ items: get().items.filter(i => i.id !== product.id) })
          : set({ items: [...get().items, product] })
      },
      isWishlisted: (id) => get().items.some(i => i.id === id),
    }),
    { name: 'shopbd-wishlist' }
  )
)
