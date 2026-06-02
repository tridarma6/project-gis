export function isCurrentlyOpen(jamBuka, jamTutup) {
  if (!jamBuka || !jamTutup) return null
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const [bukaH, bukaM] = jamBuka.split(':').map(Number)
  const [tutupH, tutupM] = jamTutup.split(':').map(Number)
  const bukaMinutes = bukaH * 60 + bukaM
  const tutupMinutes = tutupH * 60 + tutupM
  return currentMinutes >= bukaMinutes && currentMinutes <= tutupMinutes
}

export function canCancelBooking(status) {
  return status === 'pending' || status === 'confirmed'
}

export function getValue(obj, ...keys) {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) return obj[key]
  }
  return null
}

export function flattenCategories(cats) {
  const result = []
  cats.forEach((cat) => {
    if (cat.children?.length) {
      cat.children.forEach((sub) => result.push({ ...sub, parentName: cat.name }))
    } else {
      result.push(cat)
    }
  })
  return result
}

export function generateSlug(name) {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function getRatingDistribution(reviews) {
  const distribution = [0, 0, 0, 0, 0]
  reviews.forEach((r) => {
    const idx = Math.round(r.rating) - 1
    if (idx >= 0 && idx < 5) distribution[idx]++
  })
  return distribution
}

export function parseCoordinate(value, fallback = 0) {
  const parsed = parseFloat(value)
  return isNaN(parsed) ? fallback : parsed
}

export function isValidCoordinate(lat, lng) {
  const latN = parseFloat(lat)
  const lngN = parseFloat(lng)
  return !!(latN && lngN && Math.abs(latN) >= 0.01 && Math.abs(lngN) >= 0.01)
}
