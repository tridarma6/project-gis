import { useRef } from 'react'
import { ImagePlus, X } from 'lucide-react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import RegionSelects from '../ui/RegionSelects'
import LocationPicker from '../map/LocationPicker'
import { flattenCategories } from '../../utils/helpers'

export default function BengkelFormModal({
  isOpen, onClose, onSubmit, editing,
  form, onFormChange,
  regionProvinceId, regionCityId, regionDistrictId,
  onRegionChange,
  onLocationChange,
  categories = [],
  submitting = false,
  foto = null,
  onFotoChange,
  removeFoto = false,
  onRemoveFoto,
}) {
  const flattened = flattenCategories(categories)
  const fileInputRef = useRef(null)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editing ? 'Edit Bengkel' : 'Tambah Bengkel'} size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Nama Bengkel" name="name" value={form.name} onChange={onFormChange} required />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Kategori</label>
            <select name="category_id" value={form.category_id} onChange={onFormChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm" required>
              <option value="">Pilih Kategori</option>
              {flattened.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.parentName ? `${cat.parentName} - ${cat.name}` : cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Foto Bengkel</label>
          <div className="flex items-start gap-4">
            {(foto || (editing?.foto_url && !removeFoto)) ? (
              <div className="relative w-32 h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700">
                <img
                  src={foto ? URL.createObjectURL(foto) : `/uploads/${editing.foto_url}`}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    onFotoChange?.(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                    if (editing?.foto_url) onRemoveFoto?.()
                  }}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-32 h-24 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 overflow-hidden cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-colors bg-slate-50 dark:bg-slate-800 flex items-center justify-center"
              >
                <div className="flex flex-col items-center gap-1 text-slate-400">
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-xs">Upload</span>
                </div>
              </div>
            )}
            <div className="flex-1 text-xs text-slate-400 self-center">
              <p>Format: JPG, PNG, WebP. Maks 5MB.</p>
              {!foto && !editing?.foto_url && !removeFoto && <p className="mt-1">Klik area upload untuk memilih file.</p>}
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file && file.size > 5 * 1024 * 1024) {
                alert('Ukuran file maksimal 5MB')
                e.target.value = ''
                return
              }
              onFotoChange?.(file || null)
            }}
          />
          {(foto || (editing?.foto_url && !removeFoto)) && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Ganti Foto
            </button>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Deskripsi</label>
          <textarea name="description" value={form.description} onChange={onFormChange} rows={3} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm" />
        </div>
        <Input label="Alamat" name="address" value={form.address} onChange={onFormChange} required />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Lokasi (Provinsi, Kab/Kota, Kecamatan)</label>
          <RegionSelects
            provinceId={regionProvinceId}
            cityId={regionCityId}
            districtId={regionDistrictId}
            onChange={onRegionChange}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Kecamatan (manual)" name="kecamatan" value={form.kecamatan} onChange={onFormChange} />
          <Input label="Telepon" name="phone" value={form.phone} onChange={onFormChange} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Jam Buka" type="time" name="jam_buka" value={form.jam_buka} onChange={onFormChange} />
          <Input label="Jam Tutup" type="time" name="jam_tutup" value={form.jam_tutup} onChange={onFormChange} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Lokasi (geser marker untuk menentukan posisi)</label>
          <LocationPicker latitude={form.latitude} longitude={form.longitude} onLocationChange={onLocationChange} height="300px" />
          <div className="grid grid-cols-2 gap-4 mt-2">
            <Input label="Latitude" name="latitude" value={form.latitude} onChange={(e) => onFormChange({ target: { name: 'latitude', value: parseFloat(e.target.value) || 0 } })} type="number" step="any" />
            <Input label="Longitude" name="longitude" value={form.longitude} onChange={(e) => onFormChange({ target: { name: 'longitude', value: parseFloat(e.target.value) || 0 } })} type="number" step="any" />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="secondary" type="button" onClick={onClose}>Batal</Button>
          <Button type="submit" loading={submitting}>{editing ? 'Simpan' : 'Tambah'}</Button>
        </div>
      </form>
    </Modal>
  )
}
