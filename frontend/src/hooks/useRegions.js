import { useState, useEffect } from 'react'
import { regionAPI } from '../services/region.service'

const cache = { provinces: null, cities: {}, districts: {} }

export function useRegions(defaults = {}) {
  const [provinces, setProvinces] = useState([])
  const [cities, setCities] = useState([])
  const [districts, setDistricts] = useState([])
  const [loadingCities, setLoadingCities] = useState(false)
  const [loadingDistricts, setLoadingDistricts] = useState(false)
  const [provinceId, setProvinceId] = useState(defaults.provinceId || '')
  const [cityId, setCityId] = useState(defaults.cityId || '')
  const [districtId, setDistrictId] = useState(defaults.districtId || '')

  useEffect(() => {
    if (cache.provinces) {
      setProvinces(cache.provinces)
    } else {
      regionAPI.getProvinces().then((res) => {
        const data = res.data.data || []
        cache.provinces = data
        setProvinces(data)
      })
    }
  }, [])

  useEffect(() => {
    if (!provinceId) {
      setCities([])
      setDistricts([])
      return
    }
    if (cache.cities[provinceId]) {
      setCities(cache.cities[provinceId])
      return
    }
    setLoadingCities(true)
    regionAPI.getCities(provinceId).then((res) => {
      const data = res.data.data || []
      cache.cities[provinceId] = data
      setCities(data)
      setLoadingCities(false)
    }).catch(() => setLoadingCities(false))
  }, [provinceId])

  useEffect(() => {
    if (!cityId) {
      setDistricts([])
      return
    }
    if (cache.districts[cityId]) {
      setDistricts(cache.districts[cityId])
      return
    }
    setLoadingDistricts(true)
    regionAPI.getDistricts(cityId).then((res) => {
      const data = res.data.data || []
      cache.districts[cityId] = data
      setDistricts(data)
      setLoadingDistricts(false)
    }).catch(() => setLoadingDistricts(false))
  }, [cityId])

  const handleProvinceChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    setProvinceId(val)
    setCityId('')
    setDistrictId('')
  }

  const handleCityChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    setCityId(val)
    setDistrictId('')
  }

  const handleDistrictChange = (e) => {
    const val = e.target.value ? Number(e.target.value) : ''
    setDistrictId(val)
  }

  return {
    provinces, cities, districts,
    provinceId, cityId, districtId,
    loadingCities, loadingDistricts,
    setProvinceId, setCityId, setDistrictId,
    handleProvinceChange, handleCityChange, handleDistrictChange,
  }
}
