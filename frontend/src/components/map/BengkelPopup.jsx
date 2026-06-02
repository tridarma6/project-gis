import L from 'leaflet'
import { formatStarRating, formatRating, formatDistance } from '../../utils/formatters'

export function mountBengkelPopup(marker, bengkel, onDetailClick, onDirectionClick) {
  const rating = bengkel.rating || bengkel.average_rating || 0
  const address = bengkel.address || bengkel.alamat || bengkel.kecamatan || ''
  const reviewCount = bengkel.total_reviews || bengkel.jumlahReview || 0
  const jarak = bengkel.jarak

  const container = L.DomUtil.create('div')
  container.style.cssText = 'min-width:220px;font-family:"Inter",system-ui,sans-serif;padding:4px'

  const createEl = (tag, styles, text) => {
    const el = document.createElement(tag)
    if (styles) Object.assign(el.style, styles)
    if (text) el.textContent = text
    return el
  }

  const nameEl = createEl('h3', { margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: '#0f172a' }, bengkel.name || bengkel.nama)
  container.appendChild(nameEl)

  if (address) {
    const addrEl = createEl('p', { margin: '0 0 4px', fontSize: '12px', color: '#64748b' }, address)
    container.appendChild(addrEl)
  }

  const ratingRow = createEl('div', { display: 'flex', alignItems: 'center', gap: '8px', margin: '8px 0' })
  const starsEl = createEl('span', { color: '#f59e0b', fontSize: '14px' }, formatStarRating(rating))
  const scoreEl = createEl('span', { fontSize: '13px', fontWeight: '600', color: '#0f172a' }, formatRating(rating))
  const countEl = createEl('span', { fontSize: '12px', color: '#94a3b8' }, `(${reviewCount})`)
  ratingRow.appendChild(starsEl)
  ratingRow.appendChild(scoreEl)
  ratingRow.appendChild(countEl)
  container.appendChild(ratingRow)

  if (jarak) {
    const jarakEl = createEl('p', { margin: '0 0 8px', fontSize: '12px', color: '#3b82f6', fontWeight: '600' }, formatDistance(jarak))
    container.appendChild(jarakEl)
  }

  const btnRow = createEl('div', { display: 'flex', gap: '6px', marginTop: '4px' })

  const detailBtn = createEl('button',
    {
      flex: '1', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
      color: 'white', border: 'none', padding: '8px 12px', borderRadius: '10px',
      fontSize: '12px', fontWeight: '600', cursor: 'pointer'
    },
    'Lihat Detail'
  )
  detailBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    onDetailClick?.(bengkel.id)
  })
  btnRow.appendChild(detailBtn)

  // const dirBtn = createEl('button',
  //   {
  //     flex: '1', background: 'transparent', color: '#3b82f6',
  //     border: '1.5px solid #3b82f6', padding: '8px 12px', borderRadius: '10px',
  //     fontSize: '12px', fontWeight: '600', cursor: 'pointer'
  //   },
  //   'Petunjuk Arah'
  // )
  // dirBtn.addEventListener('click', (e) => {
  //   e.stopPropagation()
  //   onDirectionClick?.(bengkel)
  // })
  // btnRow.appendChild(dirBtn)

  container.appendChild(btnRow)

  marker.unbindPopup()
  marker.bindPopup(container)
}
