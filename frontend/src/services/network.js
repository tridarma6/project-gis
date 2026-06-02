import { useState, useEffect } from 'react'

const listeners = new Set()

function notifyListeners(online) {
  listeners.forEach((fn) => fn(online))
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => notifyListeners(true))
  window.addEventListener('offline', () => notifyListeners(false))
}

export function isOnline() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true
}

export function onNetworkChange(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function useNetworkStatus() {
  const [online, setOnline] = useState(isOnline())

  useEffect(() => {
    return onNetworkChange(setOnline)
  }, [])

  return online
}
