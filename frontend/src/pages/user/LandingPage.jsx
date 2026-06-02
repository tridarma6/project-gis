import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAsyncData } from '../../hooks/useAsync'
import { useGeolocation } from '../../hooks/useGeolocation'
import { bengkelAPI } from '../../services/bengkel.service'
import { categoryAPI } from '../../services/category.service'
import HeroSection from '../../components/home/HeroSection'
import MapSection from '../../components/home/MapSection'
import BengkelGrid from '../../components/home/BengkelGrid'
import CTASection from '../../components/home/CTASection'

export default function LandingPage() {
  const navigate = useNavigate()
  const [locationLoading, setLocationLoading] = useState(false)
  const mapRef = useRef(null)
  const { location: geoLocation, getLocation } = useGeolocation()

  const { data: bengkels, loading } = useAsyncData(
    () => bengkelAPI.list({ page: 1, limit: 100 }).then((res) => res.data.data.data || []),
    []
  )
  const { data: categories } = useAsyncData(
    () => categoryAPI.getAll().then((res) => res.data.data || []),
    []
  )

  const topBengkels = useMemo(() => {
    if (!bengkels) return []
    return [...bengkels]
      .sort((a, b) => (b.rating || b.average_rating || 0) - (a.rating || a.average_rating || 0))
      .slice(0, 6)
  }, [bengkels])

  useEffect(() => {
    getLocation()
  }, [getLocation])

  useEffect(() => {
    if (!geoLocation || !mapRef.current) return
    mapRef.current.flyTo([geoLocation.lat, geoLocation.lng], 14, {
      duration: 1.5, easeLinearity: 0.2,
    })
  }, [geoLocation])

  const handleMapReady = useCallback((instance) => {
    mapRef.current = instance
  }, [])

  const handleMarkerClick = useCallback((id) => {
    navigate(`/bengkel/${id}`)
  }, [navigate])

  const handleSearch = useCallback(({ query, category }) => {
    const params = new URLSearchParams()
    if (query) params.set('search', query)
    if (category) params.set('category_id', category)
    navigate(`/bengkel?${params.toString()}`)
  }, [navigate])

  const handleGetLocation = useCallback(() => {
    if (!navigator.geolocation) return
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationLoading(false)
        navigate(`/bengkel?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&radius=5`)
      },
      () => setLocationLoading(false),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [navigate])

  return (
    <div className="flex flex-col">
      <HeroSection
        categories={categories || []}
        onSearch={handleSearch}
        onGetLocation={handleGetLocation}
        locationLoading={locationLoading}
      />
      <MapSection bengkels={bengkels || []} center={[-6.9175, 107.6191]} userLocation={geoLocation} onMapReady={handleMapReady} onMarkerClick={handleMarkerClick} />
      <BengkelGrid
        bengkels={topBengkels}
        loading={loading}
        title="Bengkel Terpopuler"
        subtitle="Temukan bengkel dengan rating tertinggi dan terpercaya di sekitar Anda"
      />
      <CTASection />
    </div>
  )
}
