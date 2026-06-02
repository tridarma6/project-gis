import { memo, useEffect, useRef, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useTheme } from '../../contexts/ThemeContext'
import { LIGHT_TILES, DARK_TILES, TILE_ATTR } from '../../utils/map'

const customIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="48" viewBox="0 0 30 48" style="filter:drop-shadow(0 4px 8px rgba(0,0,0,0.3))">
    <path fill="#3b82f6" d="M15 0C6.7 0 0 6.7 0 15c0 9.5 12.9 29.5 13.5 30.4.5.7 1.5 1.1 1.5 1.1s1-.4 1.5-1.1C17.1 44.5 30 24.5 30 15 30 6.7 23.3 0 15 0z"/>
    <circle fill="white" cx="15" cy="15" r="7"/>
  </svg>`,
  iconSize: [30, 48],
  iconAnchor: [15, 48],
  popupAnchor: [0, -48],
  className: '',
})

function LocationPickerInner({ latitude, longitude, onLocationChange, height = '400px' }) {
  const { dark } = useTheme()
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const markerRef = useRef(null)
  const tileLayerRef = useRef(null)

  const handlePositionChange = useCallback((lat, lng) => {
    onLocationChange?.(lat, lng)
  }, [onLocationChange])

  useEffect(() => {
    if (mapInstance.current) return
    const center = latitude && longitude ? [latitude, longitude] : [-6.9175, 107.6191]

    mapInstance.current = L.map(mapRef.current, {
      center,
      zoom: 14,
      zoomControl: true,
    })

    tileLayerRef.current = L.tileLayer(dark ? DARK_TILES : LIGHT_TILES, {
      attribution: TILE_ATTR,
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(mapInstance.current)

    markerRef.current = L.marker(center, { draggable: true, icon: customIcon }).addTo(mapInstance.current)

    markerRef.current.on('dragend', () => {
      const pos = markerRef.current.getLatLng()
      handlePositionChange(pos.lat, pos.lng)
    })

    mapInstance.current.on('click', (e) => {
      markerRef.current.setLatLng(e.latlng)
      handlePositionChange(e.latlng.lat, e.latlng.lng)
    })

    return () => {
      mapInstance.current?.remove()
      mapInstance.current = null
    }
  }, [])

  useEffect(() => {
    if (!tileLayerRef.current) return
    tileLayerRef.current.setUrl(dark ? DARK_TILES : LIGHT_TILES)
  }, [dark])

  useEffect(() => {
    if (latitude && longitude && markerRef.current) {
      markerRef.current.setLatLng([latitude, longitude])
      mapInstance.current?.setView([latitude, longitude], 14)
    }
  }, [latitude, longitude])

  return <div ref={mapRef} style={{ height, width: '100%', borderRadius: '0.75rem' }} />
}

const LocationPicker = memo(LocationPickerInner)
export default LocationPicker
