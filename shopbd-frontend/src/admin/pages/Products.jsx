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

export default function AdminProducts() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const [imageFile, setImageFile]     = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const fileRef = useRef()

  const { data } = useQuery({ queryKey:['admin-products'], queryFn:() => adminAPI.products().then(r=>r.data.data).catch(()=>DEMO) })
  const products = (data || DEMO).filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const saveMutation = useMutation({
    mutationFn: ({ formData, editingId }) =>
      editingId ? adminAPI.updateProduct(editingId, formData) : adminAPI.createProduct(formData),
    onSuccess: (res, { editingId, imgFile }) => {
      qc.invalidateQueries(['admin-products'])
      toast.success(editingId ? 'Product updated!' : 'Product created!')
      if (imgFile) {
        const productId = editingId ?? res.data?.data?.id
        if (productId) uploadImageMutation.mutate({ id: productId, file: imgFile })
        else closeModal()
      } else {
        closeModal()
      }
    },
    onError: (err) => {
      const msg = err?.response?.data?.message
        || Object.values(err?.response?.data?.errors || {})[0]?.[0]
        || 'Something went wrong'
      toast.error(msg)
    },
  })

  const uploadImageMutation = useMutation({
    mutationFn: ({ id, file }) => adminAPI.uploadImage(id, file),
    onSuccess: () => { qc.invalidateQueries(['admin-products']); toast.success('Image uploaded!'); closeModal() },
    onError:   (err) => {
      const msg = err?.response?.data?.message || 'Image upload failed'
      toast.error(msg)
      closeModal()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: id => adminAPI.deleteProduct(id),
    onSuccess: () => { qc.invalidateQueries(['admin-products']); toast.success('Product deleted') },
  })

  function openEdit(p) { setEditing(p); setForm({ name:p.name, sku:p.sku, price:p.price, sale_price:p.sale_price, stock:p.stock, category:p.category?.name ?? p.category, description:p.description||'', status:p.status }); setImageFile(null); setImagePreview(p.image||null); setShowModal(true) }
  function openNew()   { setEditing(null); setForm(EMPTY); setImageFile(null); setImagePreview(null); setShowModal(true) }
  function closeModal(){ setShowModal(false); setEditing(null); setImageFile(null); setImagePreview(null) }

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const allowed = ['image/webp', 'image/jpeg', 'image/png']
    if (!allowed.includes(file.type)) { toast.error('Only .webp, .jpg, .png allowed'); return }
    if (file.size > 2 * 1024 * 1024)  { toast.error('Image must be under 2 MB'); return }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }
  function handleDelete(p) { if (confirm(`Delete "${p.name}"?`)) deleteMutation.mutate(p.id) }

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
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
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

              {/* Image Upload */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Product Image <span className="text-gray-400">(webp, jpg, png · max 2 MB)</span></label>
                <div
                  onClick={() => fileRef.current.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-400 transition-colors"
                >
                  {imagePreview
                    ? <img src={imagePreview} alt="preview" className="h-24 object-contain rounded-lg" />
                    : <span className="text-xs text-gray-400">Click to select image (.webp recommended)</span>
                  }
                  {imageFile && <span className="text-xs text-blue-500">{imageFile.name}</span>}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".webp,.jpg,.jpeg,.png,image/webp,image/jpeg,image/png"
                  className="hidden"
                  onChange={handleImageChange}
                />
                {/* Upload image immediately when editing an existing product */}
                {editing && imageFile && (
                  <button
                    onClick={() => uploadImageMutation.mutate({ id: editing.id, file: imageFile })}
                    disabled={uploadImageMutation.isPending}
                    className="mt-2 w-full text-xs py-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 disabled:opacity-60"
                  >
                    {uploadImageMutation.isPending ? 'Uploading...' : 'Upload Image Now'}
                  </button>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={closeModal} className="flex-1 btn-outline">Cancel</button>
                <button
                  onClick={() => saveMutation.mutate({ formData: form, editingId: editing?.id ?? null, imgFile: imageFile })}
                  disabled={saveMutation.isPending || uploadImageMutation.isPending}
                  className="flex-1 btn-primary disabled:opacity-60"
                >
                  {(saveMutation.isPending || uploadImageMutation.isPending) ? 'Saving...' : (editing ? 'Update Product' : 'Create Product')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
