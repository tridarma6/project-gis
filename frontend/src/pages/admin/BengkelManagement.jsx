import { useState, useEffect } from 'react'
import { adminAPI, categoryAPI, bengkelAPI } from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import DataTable from '../../components/ui/DataTable'
import SearchInput from '../../components/ui/SearchInput'
import BengkelFormModal from '../../components/admin/BengkelFormModal'
import ConfirmDeleteButton from '../../components/admin/ConfirmDeleteButton'

export default function BengkelManagement() {
  const { addToast } = useToast()
  const [bengkels, setBengkels] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, total_pages: 0 })
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [foto, setFoto] = useState(null)
  const [removeFoto, setRemoveFoto] = useState(false)
  const [form, setForm] = useState({
    name: '', description: '', address: '', kecamatan: '',
    region_id: null, latitude: -6.9175, longitude: 107.6191, phone: '',
    jam_buka: '', jam_tutup: '', category_id: '',
  })
  const [regionProvinceId, setRegionProvinceId] = useState('')
  const [regionCityId, setRegionCityId] = useState('')
  const [regionDistrictId, setRegionDistrictId] = useState('')

  const fetchData = async (page = 1) => {
    setLoading(true)
    try {
      const [bengkelRes, catRes] = await Promise.all([
        adminAPI.getBengkel({ page, limit: 10, search }),
        categoryAPI.getAll(),
      ])
      setBengkels(bengkelRes.data.data.data || [])
      setPagination(bengkelRes.data.data)
      setCategories(catRes.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const openCreate = () => {
    setEditing(null)
    setFoto(null)
    setForm({ name: '', description: '', address: '', kecamatan: '', region_id: null, latitude: -6.9175, longitude: 107.6191, phone: '', jam_buka: '', jam_tutup: '', category_id: '' })
    setRegionProvinceId('')
    setRegionCityId('')
    setRegionDistrictId('')
    setRemoveFoto(false)
    setShowModal(true)
  }

  const openEdit = (bengkel) => {
    setEditing(bengkel)
    setFoto(null)
    setForm({
      name: bengkel.name, description: bengkel.description || '', address: bengkel.address,
      kecamatan: bengkel.kecamatan || '', region_id: bengkel.region_id || null,
      latitude: bengkel.latitude, longitude: bengkel.longitude,
      phone: bengkel.phone || '', jam_buka: bengkel.jam_buka || '', jam_tutup: bengkel.jam_tutup || '',
      category_id: bengkel.category_id,
    })
    if (bengkel.region) {
      setRegionProvinceId(bengkel.region.province_id || '')
      setRegionCityId(bengkel.region.city_id || '')
      setRegionDistrictId(bengkel.region_id || '')
    }
    setRemoveFoto(false)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        region_id: form.region_id ? Number(form.region_id) : null,
      }
      let bengkelId
      if (editing) {
        await bengkelAPI.update(editing.id, payload)
        bengkelId = editing.id
        addToast('Bengkel berhasil diperbarui', 'success')
      } else {
        const res = await bengkelAPI.create(payload)
        bengkelId = res.data.data?.id || res.data.data?.ID
        addToast('Bengkel berhasil dibuat', 'success')
      }

      if (foto && bengkelId) {
        const formData = new FormData()
        formData.append('foto', foto)
        await bengkelAPI.uploadFoto(bengkelId, formData)
      } else if (removeFoto && bengkelId && editing?.foto_url) {
        await bengkelAPI.deleteFoto(bengkelId)
      }

      setShowModal(false)
      setFoto(null)
      setRemoveFoto(false)
      fetchData(pagination.page)
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal menyimpan bengkel', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFotoChange = (file) => {
    setFoto(file)
  }

  const handleRemoveFoto = () => {
    setRemoveFoto(true)
  }

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteBengkel(id)
      addToast('Bengkel berhasil dihapus', 'success')
      fetchData(pagination.page)
    } catch (err) {
      addToast('Gagal menghapus bengkel', 'error')
    }
  }

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleLocationChange = (lat, lng) => {
    setForm({ ...form, latitude: lat, longitude: lng })
  }

  const handleRegionChange = ({ provinceId, cityId, districtId }) => {
    setRegionProvinceId(provinceId)
    setRegionCityId(cityId)
    setRegionDistrictId(districtId)
    setForm({ ...form, region_id: districtId || null })
  }

  const columns = [
    { key: 'foto', label: 'Foto', hideOnMobile: true, render: (b) => (
      b.foto_url ? (
        <img src={`/uploads/${b.foto_url}`} alt={b.name} className="w-12 h-8 rounded object-cover" />
      ) : (
        <div className="w-12 h-8 rounded bg-slate-100 dark:bg-slate-700" />
      )
    )},
    { key: 'name', label: 'Nama', render: (b) => (
      <div>
        <p className="font-medium">{b.name}</p>
        <p className="text-xs text-slate-400">{b.address?.slice(0, 40)}...</p>
      </div>
    )},
    { key: 'category', label: 'Kategori', hideOnMobile: true, render: (b) => <Badge variant="primary">{b.category?.name}</Badge> },
    { key: 'kecamatan', label: 'Kecamatan', hideOnMobile: true },
    { key: 'rating', label: 'Rating', align: 'center', render: (b) => <span className="text-yellow-500">★ {b.rating?.toFixed(1) || '-'}</span> },
    { key: 'actions', label: 'Aksi', align: 'right', render: (b) => (
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>Edit</Button>
        <ConfirmDeleteButton onConfirm={() => handleDelete(b.id)} label="Hapus" message="Yakin ingin menghapus bengkel ini?" />
      </div>
    )},
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Bengkel</h1>
        <Button onClick={openCreate}>+ Tambah Bengkel</Button>
      </div>

      <Card className="mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Cari bengkel..." />
      </Card>

      <Card padding={false}>
        <DataTable columns={columns} data={bengkels} loading={loading} emptyTitle="Tidak Ada Bengkel" />
        {pagination.total_pages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <Pagination page={pagination.page} totalPages={pagination.total_pages} onPageChange={(p) => fetchData(p)} />
          </div>
        )}
      </Card>

      <BengkelFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        editing={editing}
        form={form}
        onFormChange={handleFormChange}
        regionProvinceId={regionProvinceId}
        regionCityId={regionCityId}
        regionDistrictId={regionDistrictId}
        onRegionChange={handleRegionChange}
        onLocationChange={handleLocationChange}
        categories={categories}
        submitting={submitting}
        foto={foto}
        onFotoChange={handleFotoChange}
        removeFoto={removeFoto}
        onRemoveFoto={handleRemoveFoto}
      />
    </div>
  )
}
