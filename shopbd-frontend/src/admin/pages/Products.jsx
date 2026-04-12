import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'

const DEMO = Array.from({ length: 12 }, (_, i) => ({
  id: i+1, name: ['Xiaomi Redmi Note 13 Pro','Nike Air Max','JBL Tune 510BT','HP Laptop 15s','Samsung Tab A8','Sony WH-1000XM5','Vaseline Lotion','Tefal Pan','Polo Shirt','Amazfit Bip 5','Pran Mango Bar','Nivea Face Wash'][i],
  sku: `SKU-${1000+i}`, price:[28000,5099,3999,65000,25000,38000,350,2800,799,9000,100,250][i],
  sale_price:[22999,3299,2799,52000,19999,29999,299,2100,549,7200,84,199][i],
  stock:[12,45,8,3,22,5,120,30,85,18,200,60][i],
  category:['Electronics','Fashion','Electronics','Computers','Electronics','Electronics','Health','Home','Fashion','Electronics','Grocery','Health'][i],
  status: i%5===0 ? 'inactive' : 'active',
  image:`https://placehold.co/60x60/f0f4ff/0F3460?text=P${i+1}`,
}))

const EMPTY = { name:'', sku:'', price:'', sale_price:'', stock:'', category:'', description:'', status:'active' }

const IMAGE_VIEWS = [
  { key: 'front',  label: 'Front View' },
  { key: 'back',   label: 'Back View'  },
  { key: 'side',   label: 'Side View'  },
  { key: 'camera', label: 'Camera View'},
]

function ImageSlot({ viewKey, label, preview, file, onFileChange, onUpload, uploading, editing, productSlug }) {
  const ref = useRef()
  // show the clean filename that will be saved: e.g. front.webp
  const savedAs = productSlug && file
    ? `${productSlug}/${viewKey}.${file.name.split('.').pop()}`
    : null

  return (
    <div className="flex flex-col gap-1">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-gray-600">{label}</label>
        {preview && !file && (
          <span className="text-[10px] text-green-600 font-medium">✓ Saved</span>
        )}
      </div>

      {/* Drop zone */}
      <div
        onClick={() => ref.current.click()}
        className={`relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-h-[100px] overflow-hidden group
          ${preview ? 'border-blue-200 bg-blue-50/30 hover:border-blue-400' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/20'}`}
      >
        {preview ? (
          <>
            <img src={preview} alt={label} className="h-20 object-contain rounded-lg" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
              <span className="text-white text-[10px] font-semibold">Click to change</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1 py-2">
            <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            <span className="text-[10px] text-gray-400 text-center leading-tight">
              Click to upload<br/><span className="font-medium">{label}</span>
            </span>
          </div>
        )}
      </div>

      <input
        ref={ref}
        type="file"
        accept=".webp,.jpg,.jpeg,.png,image/webp,image/jpeg,image/png"
        className="hidden"
        onChange={onFileChange}
      />

      {/* New file selected — show save path */}
      {file && (
        <div className="text-[10px] text-gray-500 bg-gray-50 rounded px-2 py-1 truncate">
          Will save as: <span className="text-blue-600 font-medium">{savedAs || file.name}</span>
        </div>
      )}

      {/* Upload now button (edit mode) */}
      {editing && file && (
        <button
          onClick={onUpload}
          disabled={uploading}
          className="text-[10px] py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 font-semibold transition-colors"
        >
          {uploading ? 'Uploading…' : `Save ${label}`}
        </button>
      )}
    </div>
  )
}

export default function AdminProducts() {
  const qc = useQueryClient()
  const [search, setSearch]       = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)

  // { front: { file, preview }, back: {...}, side: {...}, camera: {...} }
  const [views, setViews] = useState({ front:{}, back:{}, side:{}, camera:{} })

  const { data } = useQuery({ queryKey:['admin-products'], queryFn:() => adminAPI.products().then(r=>r.data.data).catch(()=>DEMO) })
  const products = (data || DEMO).filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const uploadViewMutation = useMutation({
    mutationFn: ({ id, file, type }) => adminAPI.uploadImage(id, file, type),
    onSuccess: (_, { type }) => {
      qc.invalidateQueries(['admin-products'])
      toast.success(`${type} image uploaded!`)
    },
    onError: (err, { type }) => {
      toast.error(err?.response?.data?.message || `${type} upload failed`)
    },
  })

  const saveMutation = useMutation({
    mutationFn: ({ formData, editingId }) =>
      editingId ? adminAPI.updateProduct(editingId, formData) : adminAPI.createProduct(formData),
    onSuccess: async (res, { editingId }) => {
      qc.invalidateQueries(['admin-products'])
      toast.success(editingId ? 'Product updated!' : 'Product created!')
      const productId = editingId ?? res.data?.data?.id
      if (productId) {
        const uploads = IMAGE_VIEWS
          .filter(v => views[v.key]?.file)
          .map(v => adminAPI.uploadImage(productId, views[v.key].file, v.key)
            .then(() => toast.success(`${v.label} uploaded!`))
            .catch(() => toast.error(`${v.label} upload failed`))
          )
        await Promise.all(uploads)
        qc.invalidateQueries(['admin-products'])
      }
      closeModal()
    },
    onError: (err) => {
      const msg = err?.response?.data?.message
        || Object.values(err?.response?.data?.errors || {})[0]?.[0]
        || 'Something went wrong'
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: id => adminAPI.deleteProduct(id),
    onSuccess: () => { qc.invalidateQueries(['admin-products']); toast.success('Product deleted') },
  })

  function normaliseUrl(url) {
    if (!url) return null
    if (url.startsWith('http')) return url
    return `http://localhost:8000${url}`
  }

  function getExistingPreview(product, type) {
    if (!product) return null
    if (type === 'front') {
      // prefer the typed front image, fall back to product.image
      const typed = product.images?.find(img => img.type === 'front')
      return normaliseUrl(typed?.url || product.image || null)
    }
    const img = product.images?.find(i => i.type === type)
    return normaliseUrl(img?.url || null)
  }

  function openEdit(p) {
    setEditing(p)
    setForm({ name:p.name, sku:p.sku, price:p.price, sale_price:p.sale_price, stock:p.stock, category:p.category?.name ?? p.category, description:p.description||'', status:p.status })
    const initial = {}
    IMAGE_VIEWS.forEach(v => { initial[v.key] = { file: null, preview: getExistingPreview(p, v.key) } })
    setViews(initial)
    setShowModal(true)
  }
  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setViews({ front:{}, back:{}, side:{}, camera:{} })
    setShowModal(true)
  }
  function closeModal() {
    setShowModal(false)
    setEditing(null)
    setViews({ front:{}, back:{}, side:{}, camera:{} })
  }

  function handleViewFileChange(viewKey, e) {
    const file = e.target.files[0]
    if (!file) return
    const allowed = ['image/webp', 'image/jpeg', 'image/png']
    if (!allowed.includes(file.type)) { toast.error('Only .webp, .jpg, .png allowed'); return }
    if (file.size > 2 * 1024 * 1024)  { toast.error('Image must be under 2 MB'); return }
    setViews(prev => ({ ...prev, [viewKey]: { file, preview: URL.createObjectURL(file) } }))
  }

  function handleDelete(p) { if (confirm(`Delete "${p.name}"?`)) deleteMutation.mutate(p.id) }

  const isSaving = saveMutation.isPending || uploadViewMutation.isPending

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <h1 className="text-base font-semibold text-gray-800">Products</h1>
          <p className="text-xs text-gray-500">{products.length} products total</p>
        </div>
        <div className="flex gap-3 sm:ml-auto">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..." className="input-field w-56" />
          <button onClick={openNew} className="btn-primary whitespace-nowrap px-4">+ Add Product</button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Product','SKU','Price','Sale Price','Stock','Category','Status','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover border border-gray-100" />
                      <span className="text-gray-800 font-medium line-clamp-1 max-w-[180px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-500">৳{p.price?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-accent font-semibold">৳{p.sale_price?.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${p.stock <= 5 ? 'text-red-500' : 'text-gray-700'}`}>{p.stock}</span>
                    {p.stock <= 5 && <span className="badge-red ml-1">Low</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{p.category?.name ?? p.category}</td>
                  <td className="px-4 py-3">
                    <span className={p.status==='active'?'badge-green':'badge-red'}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="text-xs text-blue-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(p)} className="text-xs text-red-500 hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Product Name *</label>
                <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="input-field" placeholder="Enter product name" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">SKU</label>
                  <input value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Category</label>
                  <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="select-field">
                    <option value="">Select</option>
                    {['Electronics','Fashion','Groceries','Home','Health','Sports'].map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Regular Price (৳)</label>
                  <input type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Sale Price (৳)</label>
                  <input type="number" value={form.sale_price} onChange={e=>setForm({...form,sale_price:e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Stock</label>
                  <input type="number" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Status</label>
                  <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="select-field">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
                <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={3} className="input-field resize-none" />
              </div>

              {/* Product Images — 4 views */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-2 block">
                  Product Images <span className="text-gray-400">(webp, jpg, png · max 2 MB each)</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {IMAGE_VIEWS.map(v => (
                    <ImageSlot
                      key={v.key}
                      viewKey={v.key}
                      label={v.label}
                      preview={views[v.key]?.preview || null}
                      file={views[v.key]?.file || null}
                      onFileChange={e => handleViewFileChange(v.key, e)}
                      onUpload={() => uploadViewMutation.mutate({ id: editing.id, file: views[v.key].file, type: v.key })}
                      uploading={uploadViewMutation.isPending && uploadViewMutation.variables?.type === v.key}
                      editing={!!editing}
                      productSlug={editing?.slug}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={closeModal} className="flex-1 btn-outline">Cancel</button>
                <button
                  onClick={() => saveMutation.mutate({ formData: form, editingId: editing?.id ?? null })}
                  disabled={isSaving}
                  className="flex-1 btn-primary disabled:opacity-60"
                >
                  {isSaving ? 'Saving…' : (editing ? 'Update Product' : 'Create Product')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}