import { useRef, useCallback, useEffect } from 'react'
import L from 'leaflet'
import { useTheme } from '../contexts/ThemeContext'
import { LIGHT_TILES, DARK_TILES, TILE_ATTR } from '../utils/map'

export function useMap(options = {}) {
  const { center = [-6.9175, 107.6191], zoom = 12 } = options
  const { dark } = useTheme()
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const tileLayerRef = useRef(null)
  const readyCalled = useRef(false)

  const initialize = useCallback((container) => {
    if (!container || mapInstance.current) return

    mapInstance.current = L.map(container, {
      center,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    })

    tileLayerRef.current = L.tileLayer(dark ? DARK_TILES : LIGHT_TILES, {
      attribution: TILE_ATTR,
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(mapInstance.current)

    return mapInstance.current
  }, [center, zoom, dark])

  useEffect(() => {
    if (!tileLayerRef.current || !mapInstance.current) return
    tileLayerRef.current.setUrl(dark ? DARK_TILES : LIGHT_TILES)
  }, [dark])

  const flyTo = useCallback((lat, lng, zoomLevel = 14, duration = 1.8) => {
    const map = mapInstance.current
    if (!map) return
    map.flyTo([lat, lng], zoomLevel, { duration, easeLinearity: 0.2 })
  }, [])

  const fitBounds = useCallback((results, padding = 60) => {
    const map = mapInstance.current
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

  const fitInitialBounds = useCallback((bengkels) => {
    if (!bengkels?.length || !mapInstance.current || readyCalled.current) return
    readyCalled.current = true
    const markers = bengkels.map((b) => L.marker([b.latitude, b.longitude]))
    const group = L.featureGroup(markers)
    mapInstance.current.fitBounds(group.getBounds().pad(0.1), {
      padding: [50, 50],
      maxZoom: 14,
      duration: 1.5,
      easeLinearity: 0.25,
    })
  }, [])

  const cleanup = useCallback(() => {
    mapInstance.current?.remove()
    mapInstance.current = null
    readyCalled.current = false
    tileLayerRef.current = null
  }, [])

  return { mapRef, mapInstance, initialize, flyTo, fitBounds, fitInitialBounds, cleanup }
}
