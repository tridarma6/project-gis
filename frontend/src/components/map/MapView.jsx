import { memo, useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { useTheme } from '../../contexts/ThemeContext'
import { createCategoryIcon, createUserIcon, getMarkerColor, isValidLatLng, LIGHT_TILES, DARK_TILES, SATELLITE_TILES, TILE_ATTR, SATELLITE_ATTR } from '../../utils/map'
import { mountBengkelPopup } from './BengkelPopup'

function MapViewInner({ bengkels = [], center = [-6.9175, 107.6191], zoom = 12, onMarkerClick, onMapReady, showPopup = true, isSatellite = false, userLocation = null }) {
  const { dark } = useTheme()
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const tileLayerRef = useRef(null)
  const clusterGroupRef = useRef(null)
  const readyCalled = useRef(false)
  const userMarkerRef = useRef(null)

  const handleDetailClick = useCallback((id) => {
    onMarkerClick?.(id)
  }, [onMarkerClick])

  useEffect(() => {
    if (mapInstance.current) return

    mapInstance.current = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    })

    const initialUrl = isSatellite ? SATELLITE_TILES : (dark ? DARK_TILES : LIGHT_TILES)
    tileLayerRef.current = L.tileLayer(initialUrl, {
      attribution: `${TILE_ATTR} ${SATELLITE_ATTR}`,
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(mapInstance.current)

    clusterGroupRef.current = L.markerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      disableClusteringAtZoom: 16,
    }).addTo(mapInstance.current)

    mapInstance.current.on('click', () => {
    })

    if (!readyCalled.current) {
      readyCalled.current = true
      onMapReady?.(mapInstance.current)
    }

    return () => {
      mapInstance.current?.remove()
      mapInstance.current = null
      readyCalled.current = false
      clusterGroupRef.current = null
      tileLayerRef.current = null
      userMarkerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapInstance.current) return
    requestAnimationFrame(() => {
      mapInstance.current?.invalidateSize()
    })
  }, [bengkels])

  useEffect(() => {
    if (!tileLayerRef.current) return
    const tileUrl = isSatellite ? SATELLITE_TILES : (dark ? DARK_TILES : LIGHT_TILES)
    tileLayerRef.current.setUrl(tileUrl)
  }, [dark, isSatellite])

  useEffect(() => {
    if (!mapInstance.current) return
    if (userMarkerRef.current) {
      mapInstance.current.removeLayer(userMarkerRef.current)
      userMarkerRef.current = null
    }
    if (userLocation && isValidLatLng(userLocation.lat, userLocation.lng)) {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserIcon(),
        zIndexOffset: 1000,
      }).addTo(mapInstance.current)
    }
  }, [userLocation])

  useEffect(() => {
    if (!mapInstance.current || !clusterGroupRef.current) return

    clusterGroupRef.current.clearLayers()
    const markers = []

    bengkels.forEach((b) => {
      const lat = parseFloat(b.latitude)
      const lng = parseFloat(b.longitude)
      if (!isValidLatLng(lat, lng)) return
      console.log(`Adding marker for bengkel: ${b.name} at (${lat}, ${lng})`)
      const color = getMarkerColor(b)
      const icon = createCategoryIcon(color)
      const marker = L.marker([lat, lng], { icon })

      if (showPopup) {
        mountBengkelPopup(marker, b, handleDetailClick)
      }

      markers.push(marker)
    })

    clusterGroupRef.current.addLayers(markers)
  }, [bengkels, showPopup, handleDetailClick])

  return <div ref={mapRef} className="w-full h-full" />
}

const MapView = memo(MapViewInner)
export default MapView
