import { useState, useEffect } from 'react'
import { regionAPI } from '../../services/region.service'
import { Spinner } from './Loading'

export default function RegionSelects({ provinceId, cityId, districtId, onChange, className = '' }) {
  const [provinces, setProvinces] = useState([])
  const [cities, setCities] = useState([])
  const [districts, setDistricts] = useState([])
  const [loadingCities, setLoadingCities] = useState(false)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setError(null)
    regionAPI.getProvinces().then((res) => setProvinces(res.data.data || [])).catch(() => setError('Gagal memuat provinsi'))
  }, [])

  useEffect(() => {
    if (!provinceId) { setCities([]); setDistricts([]); return }
    setLoadingCities(true)
    regionAPI.getCities(provinceId).then((res) => {
      setCities(res.data.data || [])
      setLoadingCities(false)
    }).catch(() => setLoadingCities(false))
  }, [provinceId])

  useEffect(() => {
    if (!cityId) { setDistricts([]); return }
    setLoadingDistricts(true)
    regionAPI.getDistricts(cityId).then((res) => {
      setDistricts(res.data.data || [])
      setLoadingDistricts(false)
    }).catch(() => setLoadingDistricts(false))
  }, [cityId])

  const handleProvinceChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    onChange({ provinceId: val, cityId: '', districtId: '' })
  }

  const handleCityChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    onChange({ provinceId, cityId: val, districtId: '' })
  }

  const handleDistrictChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    onChange({ provinceId, cityId, districtId: val })
  }

  const selectClass = 'w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed'

  if (error) {
    return (
      <div className="text-xs text-red-500 text-center py-2">{error}</div>
    )
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${className}`}>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Provinsi</label>
        <select value={provinceId || ''} onChange={handleProvinceChange} className={selectClass}>
          <option value="">Pilih Provinsi</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Kabupaten/Kota</label>
        <select value={cityId || ''} onChange={handleCityChange} className={selectClass} disabled={!provinceId}>
          <option value="">{loadingCities ? 'Memuat...' : 'Pilih Kab/Kota'}</option>
          {cities.length === 0 && provinceId && !loadingCities && (
            <option value="" disabled>Tidak ada data</option>
          )}
          {cities.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Kecamatan</label>
        <select value={districtId || ''} onChange={handleDistrictChange} className={selectClass} disabled={!cityId}>
          <option value="">{loadingDistricts ? 'Memuat...' : 'Pilih Kecamatan'}</option>
          {districts.length === 0 && cityId && !loadingDistricts && (
            <option value="" disabled>Tidak ada data</option>
          )}
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
