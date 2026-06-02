import { useState, useRef, useCallback, useEffect } from 'react'
import { bengkelAPI } from '../services/bengkel.service'
import { regionAPI } from '../services/region.service'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../utils/constants'

export function useBengkelSearch(mapInstance, mapActions) {
  const { flyTo, fitBounds } = mapActions
  const [bengkels, setBengkels] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [provinceId, setProvinceId] = useState('')
  const [cityId, setCityId] = useState('')
  const [districtId, setDistrictId] = useState('')
  const [searchSummary, setSearchSummary] = useState(null)
  const [radius, setRadius] = useState(5)
  const [userLocation, setUserLocation] = useState(null)
  const hasUserLocation = useRef(false)
  const [submitted, setSubmitted] = useState(false)
  const searchIdRef = useRef(0)

  useEffect(() => {
    hasUserLocation.current = !!userLocation
  }, [userLocation])

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault()
    const searchId = ++searchIdRef.current
    setLoading(true)
    setSearchSummary(null)
    const map = mapInstance.current

    try {
      const params = { page: 1, limit: 100 }
      if (search) params.search = search
      if (categoryFilter) params.category_id = categoryFilter
      if (districtId) params.region_id = districtId
      else if (cityId) params.city_id = cityId
      else if (provinceId) params.province_id = provinceId

      const res = await bengkelAPI.list(params)
      if (searchId !== searchIdRef.current) return

      const rawData = res.data?.data?.data
      const results = Array.isArray(rawData) ? rawData : []

      setBengkels(results)

      const hasRegionFilter = districtId || cityId || provinceId
      let regionName = ''
      let flewToRegion = false

      if (hasRegionFilter && map) {
        if (districtId) {
          try {
            const dRes = await regionAPI.getById(districtId)
            const district = dRes.data.data
            regionName = district.name
            if (district?.latitude && district?.longitude) {
              flyTo(district.latitude, district.longitude, 15)
              flewToRegion = true
            } else {
              const cRes = await regionAPI.getById(cityId || district.parent_id)
              const city = cRes.data.data
              if (city?.latitude && city?.longitude) {
                flyTo(city.latitude, city.longitude, 13)
                flewToRegion = true
              }
            }
          } catch {
            if (results.length > 0) fitBounds(results)
          }
        } else if (cityId) {
          try {
            const cRes = await regionAPI.getById(cityId)
            const city = cRes.data.data
            regionName = city.name
            if (city?.latitude && city?.longitude) {
              flyTo(city.latitude, city.longitude, 13)
              flewToRegion = true
            }
          } catch { /* empty */ }
        } else if (provinceId) {
          try {
            const pRes = await regionAPI.getById(provinceId)
            const prov = pRes.data.data
            regionName = prov.name
            if (prov?.latitude && prov?.longitude) {
              flyTo(prov.latitude, prov.longitude, 10)
              flewToRegion = true
            }
          } catch { /* empty */ }
        }
      }

      if (!flewToRegion && results.length > 0 && !hasUserLocation.current) {
        fitBounds(results)
      }

      if (!flewToRegion && results.length === 0 && !hasRegionFilter && map) {
        map.flyTo(DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, {
          duration: 1.5, easeLinearity: 0.25,
        })
      }

      setSubmitted(true)

      if (results.length > 0) {
        setSearchSummary({
          type: 'success',
          message: `Menemukan ${results.length} bengkel${regionName ? ` di ${regionName}` : ' di hasil pencarian'}`,
        })
      } else {
        setSearchSummary({
          type: 'info',
          message: `Tidak ada bengkel${regionName ? ` di ${regionName}` : ''}`.trim(),
        })
      }
    } catch (err) {
      if (searchId !== searchIdRef.current) return
      setSearchSummary({ type: 'error', message: 'Gagal memuat data. Silakan coba lagi.' })
      setBengkels([])
    } finally {
      setLoading(false)
    }
  }, [search, categoryFilter, provinceId, cityId, districtId, mapInstance, flyTo, fitBounds])

  const handleRegionChange = useCallback(({ provinceId: p, cityId: c, districtId: d }) => {
    setProvinceId(p)
    setCityId(c)
    setDistrictId(d)
  }, [])

  const clearSearch = useCallback(() => {
    setSearch('')
    setCategoryFilter('')
    setProvinceId('')
    setCityId('')
    setDistrictId('')
    setSearchSummary(null)
    setSubmitted(false)
  }, [])

  return {
    bengkels, setBengkels,
    loading, setLoading,
    search, setSearch,
    categoryFilter, setCategoryFilter,
    provinceId, cityId, districtId,
    radius, setRadius,
    userLocation, setUserLocation,
    submitted, setSubmitted,
    searchSummary, setSearchSummary,
    handleSearch, handleRegionChange, clearSearch,
  }
}
