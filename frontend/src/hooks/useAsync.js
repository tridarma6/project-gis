import { useState, useRef, useCallback, useEffect } from 'react'

export function useAsync(options = {}) {
  const { immediate = false, onError } = options
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)
  const idRef = useRef(0)

  const execute = useCallback(async (asyncFn) => {
    idRef.current += 1
    const requestId = idRef.current

    if (abortRef.current) {
      abortRef.current.abort()
    }
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)

    try {
      const result = await asyncFn(controller.signal)
      if (requestId === idRef.current) {
        setData(result)
        setLoading(false)
      }
      return result
    } catch (err) {
      if (err.name === 'AbortError' || err.name === 'CanceledError') return
      if (requestId === idRef.current) {
        setError(err)
        setLoading(false)
        onError?.(err)
      }
    }
  }, [onError])

  const reset = useCallback(() => {
    setData(null)
    setLoading(false)
    setError(null)
  }, [])

  return { data, loading, error, execute, reset }
}

export function useAsyncData(asyncFn, deps = []) {
  const { data, loading, error, execute } = useAsync({ immediate: true })

  useEffect(() => {
    execute(asyncFn)
  }, deps)

  return { data, loading, error, refetch: () => execute(asyncFn) }
}
