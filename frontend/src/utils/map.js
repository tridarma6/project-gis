import L from 'leaflet'
import { CATEGORY_COLORS } from './constants'

export function createCategoryIcon(color, pulse = false) {
  const svg = `<div style="position:relative;display:flex;flex-direction:column;align-items:center">
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="48" viewBox="0 0 30 48" style="filter:drop-shadow(0 4px 8px rgba(0,0,0,0.3))">
      <path fill="${color}" d="M15 0C6.7 0 0 6.7 0 15c0 9.5 12.9 29.5 13.5 30.4.5.7 1.5 1.1 1.5 1.1s1-.4 1.5-1.1C17.1 44.5 30 24.5 30 15 30 6.7 23.3 0 15 0z"/>
      <circle fill="white" cx="15" cy="15" r="7"/>
    </svg>
    ${pulse ? '<div style="position:absolute;top:8px;width:30px;height:30px;border-radius:50%;background:' + color + ';opacity:0.3;animation:pulse 2s infinite"></div>' : ''}
  </div>`
  return L.divIcon({
    html: svg,
    iconSize: [30, 48],
    iconAnchor: [15, 48],
    popupAnchor: [0, -48],
    className: 'custom-marker',
  })
}

export function createUserIcon() {
  return L.divIcon({
    html: `<div style="position:relative;width:24px;height:24px">
      <div style="width:16px;height:16px;background:#3b82f6;border:3px solid white;border-radius:50%;position:absolute;top:4px;left:4px;box-shadow:0 2px 8px rgba(59,130,246,0.5)"></div>
      <div style="width:24px;height:24px;background:rgba(59,130,246,0.2);border-radius:50%;animation:pulse 2s infinite"></div>
    </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    className: 'user-location-marker',
  })
}

export function getMarkerColor(bengkel) {
  const cat = bengkel.category
  const catSlug = cat?.parent?.slug || cat?.slug || ''
  return CATEGORY_COLORS[catSlug] || '#6b7280'
}

export function isValidLatLng(lat, lng) {
  const latN = parseFloat(lat)
  const lngN = parseFloat(lng)
  return !!(latN && lngN && Math.abs(latN) >= 0.01 && Math.abs(lngN) >= 0.01)
}

export const LIGHT_TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
export const DARK_TILES = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
export const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
export const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
export const SATELLITE_ATTR = '&copy; <a href="https://www.esri.com/">ESRI</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
