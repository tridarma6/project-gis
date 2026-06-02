import { useState, useEffect } from 'react'
import { categoryAPI } from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import { PageLoading } from '../../components/ui/Loading'
import ConfirmDeleteButton from '../../components/admin/ConfirmDeleteButton'
import { generateSlug } from '../../utils/helpers'

export default function CategoryManagement() {
  const { addToast } = useToast()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', icon: '', parent_id: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await categoryAPI.getAll()
      setCategories(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', slug: '', icon: '', parent_id: '' })
    setShowModal(true)
  }

  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, slug: cat.slug, icon: cat.icon || '', parent_id: cat.parent_id || '' })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form }
      if (!payload.parent_id) payload.parent_id = null

      if (editing) {
        await categoryAPI.update(editing.id, payload)
        addToast('Kategori berhasil diperbarui', 'success')
      } else {
        await categoryAPI.create(payload)
        addToast('Kategori berhasil dibuat', 'success')
      }
      setShowModal(false)
      fetchData()
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal menyimpan kategori', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await categoryAPI.delete(id)
      addToast('Kategori berhasil dihapus', 'success')
      fetchData()
    } catch (err) {
      addToast('Gagal menghapus kategori', 'error')
    }
  }

  if (loading) return <PageLoading />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Kategori</h1>
        <Button onClick={openCreate}>+ Tambah Kategori</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold">{cat.name}</h3>
                <Badge variant="primary">{cat.children?.length || 0} sub kategori</Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => openEdit(cat)}>Edit</Button>
                <ConfirmDeleteButton onConfirm={() => handleDelete(cat.id)} label="Hapus" message="Yakin ingin menghapus kategori ini?" />
              </div>
            </div>
            {cat.children?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {cat.children.map((sub) => (
                  <div key={sub.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-700 rounded-lg text-sm">
                    <span>{sub.name}</span>
                    <ConfirmDeleteButton onConfirm={() => handleDelete(sub.id)} label={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>} title="Hapus Sub Kategori" message="Yakin ingin menghapus sub kategori ini?" />
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Kategori' : 'Tambah Kategori'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nama Kategori" value={form.name} onChange={(e) => {
            const name = e.target.value
            setForm({ ...form, name, slug: editing ? form.slug : generateSlug(name) })
          }} required />
          <Input label="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
          <Input label="Icon (opsional)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Nama icon" />
          <div>
            <label className="block text-sm font-medium mb-1">Parent Kategori</label>
            <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm">
              <option value="">Kategori Utama (tanpa parent)</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Batal</Button>
            <Button type="submit">{editing ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
