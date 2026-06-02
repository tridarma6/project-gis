export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '-'
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    })
  } catch {
    return dateStr
  }
}

export function formatRating(rating) {
  return parseFloat(rating || 0).toFixed(1)
}

export function formatStarRating(rating) {
  const r = Math.round(parseFloat(rating || 0))
  return '★'.repeat(r) + '☆'.repeat(5 - r)
}

export function truncateText(text, maxLength = 40) {
  if (!text || text.length <= maxLength) return text || ''
  return text.slice(0, maxLength) + '...'
}

export function formatDistance(km) {
  if (km === undefined || km === null) return null
  return `${km.toFixed(1)} km`
}
