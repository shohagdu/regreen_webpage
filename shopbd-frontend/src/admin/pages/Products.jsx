import { useState } from 'react'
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

  const { data } = useQuery({ queryKey:['admin-products'], queryFn:() => adminAPI.products().then(r=>r.data.data).catch(()=>DEMO) })
  const products = (data || DEMO).filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const saveMutation = useMutation({
    mutationFn: d => editing ? adminAPI.updateProduct(editing.id, d) : adminAPI.createProduct(d),
    onSuccess: () => { qc.invalidateQueries(['admin-products']); toast.success(editing?'Product updated!':'Product created!'); closeModal() },
    onError:   () => toast.error('Something went wrong')
  })
  const deleteMutation = useMutation({
    mutationFn: id => adminAPI.deleteProduct(id),
    onSuccess: () => { qc.invalidateQueries(['admin-products']); toast.success('Product deleted') },
  })

  function openEdit(p) { setEditing(p); setForm({ name:p.name, sku:p.sku, price:p.price, sale_price:p.sale_price, stock:p.stock, category:p.category, description:p.description||'', status:p.status }); setShowModal(true) }
  function openNew()   { setEditing(null); setForm(EMPTY); setShowModal(true) }
  function closeModal(){ setShowModal(false); setEditing(null) }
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
                  <td className="px-4 py-3 text-gray-500 text-xs">{p.category}</td>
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
              <div className="flex gap-3 pt-2">
                <button onClick={closeModal} className="flex-1 btn-outline">Cancel</button>
                <button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending} className="flex-1 btn-primary disabled:opacity-60">
                  {saveMutation.isPending ? 'Saving...' : (editing ? 'Update Product' : 'Create Product')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
