import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'

const EMPTY = { name: '', slug: '', icon: '', status: 'active' }

export default function AdminCategories() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [search, setSearch]       = useState('')

  /* ── fetch ── */
  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => adminAPI.categories().then(r => r.data.data),
  })
  const cats = (data || []).filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  /* ── save (create / update) ── */
  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      id ? adminAPI.updateCat(id, payload) : adminAPI.createCat(payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries(['admin-categories'])
      toast.success(id ? 'Category updated!' : 'Category created!')
      closeModal()
    },
    onError: err => {
      const msg = err?.response?.data?.message
        || Object.values(err?.response?.data?.errors || {})[0]?.[0]
        || 'Something went wrong'
      toast.error(msg)
    },
  })

  /* ── toggle status ── */
  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => adminAPI.updateCat(id, { status }),
    onSuccess: () => qc.invalidateQueries(['admin-categories']),
    onError: () => toast.error('Failed to update status'),
  })

  /* ── delete ── */
  const deleteMutation = useMutation({
    mutationFn: id => adminAPI.deleteCat(id),
    onSuccess: () => {
      qc.invalidateQueries(['admin-categories'])
      toast.success('Category deleted')
    },
    onError: () => toast.error('Delete failed'),
  })

  function openNew()   { setEditing(null); setForm(EMPTY); setShowModal(true) }
  function openEdit(c) { setEditing(c); setForm({ name: c.name, slug: c.slug, icon: c.icon || '', status: c.status }); setShowModal(true) }
  function closeModal(){ setShowModal(false); setEditing(null) }

  function handleSave() {
    if (!form.name.trim()) { toast.error('Name is required'); return }
    saveMutation.mutate({ id: editing?.id ?? null, payload: form })
  }

  function handleToggle(c) {
    const next = c.status === 'active' ? 'inactive' : 'active'
    toggleMutation.mutate({ id: c.id, status: next })
  }

  function handleDelete(c) {
    if (!confirm(`Delete "${c.name}"?`)) return
    deleteMutation.mutate(c.id)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <h1 className="text-base font-semibold text-gray-800">Categories</h1>
          <p className="text-xs text-gray-500">{cats.length} categories</p>
        </div>
        <div className="flex gap-3 sm:ml-auto">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="input-field w-52"
          />
          <button onClick={openNew} className="btn-primary whitespace-nowrap px-4">
            + Add Category
          </button>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse h-20 bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cats.map(c => (
            <div key={c.id} className="card p-4 flex items-center gap-3">
              {/* Icon */}
              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                {c.icon || '📦'}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                <p className="text-xs text-gray-400">{c.products_count ?? 0} products</p>
              </div>

              {/* Actions */}
              <div className="flex flex-col items-end gap-2 shrink-0">
                {/* Status toggle */}
                <button
                  onClick={() => handleToggle(c)}
                  disabled={toggleMutation.isPending && toggleMutation.variables?.id === c.id}
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors disabled:opacity-50 ${
                    c.status === 'active'
                      ? 'bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-600'
                      : 'bg-red-100 text-red-600 hover:bg-green-100 hover:text-green-700'
                  }`}
                  title={`Click to set ${c.status === 'active' ? 'inactive' : 'active'}`}
                >
                  {c.status === 'active' ? 'Active' : 'Inactive'}
                </button>

                {/* Edit / Delete */}
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(c)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Electronics"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Slug</label>
                <input
                  value={form.slug}
                  onChange={e => setForm({ ...form, slug: e.target.value })}
                  className="input-field"
                  placeholder="auto-generated if empty"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Icon (Emoji)</label>
                <input
                  value={form.icon}
                  onChange={e => setForm({ ...form, icon: e.target.value })}
                  className="input-field"
                  placeholder="e.g. 📱"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                  className="select-field"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={closeModal} className="flex-1 btn-outline">Cancel</button>
                <button
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="flex-1 btn-primary disabled:opacity-60"
                >
                  {saveMutation.isPending ? 'Saving…' : (editing ? 'Update' : 'Create')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}