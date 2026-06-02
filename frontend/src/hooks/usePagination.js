import { useState, useMemo, useCallback } from 'react'

export function usePagination(initialPage = 1, initialLimit = 12) {
  const [page, setPage] = useState(initialPage)
  const [limit, setLimit] = useState(initialLimit)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const updatePagination = useCallback((data) => {
    if (!data) return
    setPage(data.page || 1)
    setLimit(data.limit || initialLimit)
    setTotal(data.total || 0)
    setTotalPages(data.total_pages || 0)
  }, [initialLimit])

  const pageNumbers = useMemo(() => {
    const total = totalPages
    const current = page
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
    if (current <= 3) return [1, 2, 3, '...', total]
    if (current >= total - 2) return [1, '...', total - 2, total - 1, total]
    return [1, '...', current - 1, current, current + 1, '...', total]
  }, [page, totalPages])

  const reset = useCallback(() => {
    setPage(1)
    setTotal(0)
    setTotalPages(0)
  }, [])

  return { page, limit, total, totalPages, pageNumbers, setPage, setLimit, updatePagination, reset }
}
