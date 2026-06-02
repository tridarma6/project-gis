import { useState, useCallback } from 'react'

export function useGeolocation() {
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolokasi tidak didukung browser Anda')
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLoading(false)
      },
      (err) => {
        const messages = {
          [err.PERMISSION_DENIED]: 'Izin lokasi ditolak',
          [err.POSITION_UNAVAILABLE]: 'Lokasi tidak tersedia',
          [err.TIMEOUT]: 'Waktu permintaan lokasi habis',
        }
        setError(messages[err.code] || 'Gagal mendapatkan lokasi')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
    )
  }, [])

  return { location, loading, error, getLocation }
}
