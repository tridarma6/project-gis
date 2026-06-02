import { useState, useCallback } from 'react'

const defaultForm = {
  name: '', description: '', address: '', kecamatan: '',
  region_id: null, latitude: -6.9175, longitude: 107.6191,
  phone: '', jam_buka: '', jam_tutup: '', category_id: '',
}

export function useBengkelForm(initialData = null) {
  const [form, setForm] = useState(initialData ? mapToForm(initialData) : { ...defaultForm })
  const [editing, setEditing] = useState(initialData)
  const [submitting, setSubmitting] = useState(false)
  const [regionProvinceId, setRegionProvinceId] = useState('')
  const [regionCityId, setRegionCityId] = useState('')
  const [regionDistrictId, setRegionDistrictId] = useState(initialData?.region_id || '')

  const resetForm = useCallback(() => {
    setForm({ ...defaultForm })
    setEditing(null)
    setRegionProvinceId('')
    setRegionCityId('')
    setRegionDistrictId('')
  }, [])

  const openEdit = useCallback((bengkel) => {
    setEditing(bengkel)
    setForm(mapToForm(bengkel))
    setRegionDistrictId(bengkel.region_id || '')
  }, [])

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const handleLocationChange = useCallback((lat, lng) => {
    setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
  }, [])

  const handleRegionChange = useCallback(({ provinceId, cityId, districtId }) => {
    setRegionProvinceId(provinceId)
    setRegionCityId(cityId)
    setRegionDistrictId(districtId)
    setForm((prev) => ({ ...prev, region_id: districtId || null }))
  }, [])

  const buildPayload = useCallback(() => ({
    ...form,
    category_id: Number(form.category_id),
    region_id: form.region_id ? Number(form.region_id) : null,
  }), [form])

  return {
    form, setForm, editing, submitting, setSubmitting,
    regionProvinceId, regionCityId, regionDistrictId,
    resetForm, openEdit, handleChange,
    handleLocationChange, handleRegionChange, buildPayload,
  }
}

function mapToForm(bengkel) {
  return {
    name: bengkel.name || '',
    description: bengkel.description || '',
    address: bengkel.address || '',
    kecamatan: bengkel.kecamatan || '',
    region_id: bengkel.region_id || null,
    latitude: bengkel.latitude || -6.9175,
    longitude: bengkel.longitude || 107.6191,
    phone: bengkel.phone || '',
    jam_buka: bengkel.jam_buka || '',
    jam_tutup: bengkel.jam_tutup || '',
    category_id: bengkel.category_id || '',
  }
}
