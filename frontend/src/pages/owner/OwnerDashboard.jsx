import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bengkelAPI, categoryAPI } from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { PageLoading } from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import BengkelFormModal from '../../components/admin/BengkelFormModal'
import ConfirmDeleteButton from '../../components/admin/ConfirmDeleteButton'

export default function OwnerDashboard() {
  const { addToast } = useToast()
  const [bengkels, setBengkels] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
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

  const fetchData = async () => {
    setLoading(true)
    try {
      const [bengkelRes, catRes] = await Promise.all([
        bengkelAPI.getMy(),
        categoryAPI.getAll(),
      ])
      setBengkels(bengkelRes.data.data || [])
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

  const openEdit = (b) => {
    setEditing(b)
    setFoto(null)
    setForm({
      name: b.name, description: b.description || '', address: b.address,
      kecamatan: b.kecamatan || '', region_id: b.region_id || null,
      latitude: b.latitude, longitude: b.longitude,
      phone: b.phone || '', jam_buka: b.jam_buka || '', jam_tutup: b.jam_tutup || '',
      category_id: b.category_id,
    })
    if (b.region) {
      setRegionProvinceId(b.region.province_id || '')
      setRegionCityId(b.region.city_id || '')
      setRegionDistrictId(b.region_id || '')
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
      fetchData()
    } catch (err) {
      addToast(err.response?.data?.error || 'Gagal menyimpan', 'error')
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
      await bengkelAPI.delete(id)
      addToast('Bengkel berhasil dihapus', 'success')
      fetchData()
    } catch (err) {
      addToast('Gagal menghapus', 'error')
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

  if (loading) return <PageLoading />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Pemilik Bengkel</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Kelola bengkel Anda</p>
        </div>
        <Button onClick={openCreate}>+ Tambah Bengkel</Button>
      </div>

      {bengkels.length === 0 ? (
        <Card className="text-center py-12">
          <EmptyState
            title="Belum Ada Bengkel"
            message="Anda belum memiliki bengkel. Tambahkan bengkel pertama Anda sekarang."
            actionLabel="Tambah Bengkel"
            onAction={openCreate}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {bengkels.map((b) => (
            <Card key={b.id}>
              <div className="flex items-start justify-between gap-4">
                {b.foto_url && (
                  <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0">
                    <img src={`/uploads/${b.foto_url}`} alt={b.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold">{b.name}</h3>
                    <Badge variant="primary">{b.category?.name}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mb-3">{b.description}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Alamat</p>
                      <p>{b.address?.slice(0, 30)}...</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Telepon</p>
                      <p>{b.phone || '-'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Rating</p>
                      <p className="text-yellow-600">★ {b.rating?.toFixed(1) || '-'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Jam</p>
                      <p>{b.jam_buka || '-'} - {b.jam_tutup || '-'}</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Link to={`/bengkel/${b.id}`}>
                    <Button variant="ghost" size="sm">Lihat</Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(b)}>Edit</Button>
                  <ConfirmDeleteButton onConfirm={() => handleDelete(b.id)} label="Hapus" message="Yakin ingin menghapus bengkel ini?" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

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
