import { useRef, useCallback, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import { useBengkelSearch } from '../../hooks/useBengkelSearch'
import { useAsyncData } from '../../hooks/useAsync'
import { useGeolocation } from '../../hooks/useGeolocation'
import { categoryAPI } from '../../services/category.service'
import MapView from '../../components/map/MapView'
import SearchPanel from '../../components/map/SearchPanel'
import MapLegend from '../../components/map/MapLegend'
import MapActionButtons from '../../components/map/MapActionButtons'
import BengkelDetailPanel from '../../components/map/BengkelDetailPanel'
import SearchSummaryToast from '../../components/map/SearchSummaryToast'

const DEFAULT_CENTER = [-6.9175, 107.6191]
const DEFAULT_ZOOM = 12

export default function MapPage() {
  const [selectedBengkel, setSelectedBengkel] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [nearbyClicked, setNearbyClicked] = useState(false)

  const mapInstanceRef = useRef(null)

  const flyTo = useCallback((lat, lng, zoomLevel = 14, duration = 1.8) => {
    const map = mapInstanceRef.current
    if (!map) return
    map.flyTo([lat, lng], zoomLevel, { duration, easeLinearity: 0.2 })
  }, [])

  const fitBounds = useCallback((results, padding = 60) => {
    const map = mapInstanceRef.current
    if (!map || results.length === 0) return
    if (results.length === 1) {
      flyTo(results[0].latitude, results[0].longitude, 16, 1.5)
      return
    }
    const markers = results.map((b) => L.marker([b.latitude, b.longitude]))
    const group = L.featureGroup(markers)
    map.fitBounds(group.getBounds().pad(0.15), {
      padding: [padding, padding],
      maxZoom: 16,
      duration: 1.5,
      easeLinearity: 0.25,
    })
  }, [flyTo])

  const handleMapReady = useCallback((instance) => {
    mapInstanceRef.current = instance
  }, [])

  const {
    bengkels, loading, searchSummary,
    search, setSearch,
    categoryFilter, setCategoryFilter,
    provinceId, setProvinceId,
    cityId, setCityId,
    districtId, setDistrictId,
    radius, setRadius,
    userLocation, setUserLocation,
    submitted, handleSearch,
  } = useBengkelSearch(mapInstanceRef, { flyTo, fitBounds })

  const { location: geoLocation, loading: locLoading, getLocation } = useGeolocation()

  const { data: categories } = useAsyncData(
    () => categoryAPI.getAll().then((res) => res.data.data || []),
    []
  )

  useEffect(() => {
    getLocation()
    handleSearch()
  }, [getLocation, handleSearch])

  useEffect(() => {
    if (!geoLocation) return
    const { lat, lng } = geoLocation
    setUserLocation({ lat, lng })
    flyTo(lat, lng, 14)
  }, [geoLocation, setUserLocation, flyTo])

  useEffect(() => {
    if (!geoLocation || !nearbyClicked) return
    setNearbyClicked(false)
    const { lat, lng } = geoLocation
    handleSearch(null, null, lat, lng)
  }, [geoLocation, nearbyClicked, handleSearch])

  const navigate = useNavigate()

  const handleBengkelClick = useCallback((id) => {
    navigate(`/bengkel/${id}`)
  }, [navigate])

  const handleDirectionClick = useCallback((bengkel) => {
    setSelectedBengkel(bengkel)
  }, [])

  const handleDeselect = useCallback(() => {
    setSelectedBengkel(null)
  }, [])

  const handleNearby = useCallback(() => {
    if (!navigator.geolocation || locLoading) return
    setNearbyClicked(true)
    getLocation()
  }, [locLoading, getLocation])

  const handleReset = useCallback(() => {
    setSelectedBengkel(null)
    setUserLocation(null)
  }, [setUserLocation])

  const handleRegionChange = useCallback(({ provinceId: p, cityId: c, districtId: d }) => {
    setProvinceId(p)
    setCityId(c)
    setDistrictId(d)
  }, [setProvinceId, setCityId, setDistrictId])

  return (
    <div className="relative w-full h-full">
      <SearchPanel
        search={search}
        onSearchChange={setSearch}
        categories={categories || []}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        provinceId={provinceId}
        cityId={cityId}
        districtId={districtId}
        onRegionChange={handleRegionChange}
        radius={radius}
        onRadiusChange={setRadius}
        onSubmit={handleSearch}
        onNearby={handleNearby}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters((v) => !v)}
        loading={loading}
      />

      <MapView
        bengkels={bengkels}
        userLocation={userLocation}
        selectedBengkel={selectedBengkel}
        onDirectionClick={handleDirectionClick}
        onDeselect={handleDeselect}
        onMarkerClick={handleBengkelClick}
        onMapReady={handleMapReady}
      />

      <MapLegend />
      <MapActionButtons
        onNearby={handleNearby}
        locLoading={locLoading}
      />

      {submitted && (
        <SearchSummaryToast searchSummary={searchSummary} />
      )}

      {selectedBengkel && (
        <BengkelDetailPanel
          selectedBengkel={selectedBengkel}
          onClose={handleDeselect}
        />
      )}
    </div>
  )
}
