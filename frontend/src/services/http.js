import axios from 'axios'
import { getCache, setCache } from './cache'
import { isOnline } from './network'

const http = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (config.useCache && config.method === 'get') {
    const cacheKey = `${config.method}:${config.url}:${JSON.stringify(config.params || {})}`
    const cached = getCache(cacheKey)
    if (cached) {
      return Promise.reject({ __fromCache: true, data: cached, config })
    }
  }

  return config
})

http.interceptors.response.use(
  (response) => {
    if (response.config.useCache && response.config.method === 'get') {
      const cacheKey = `${response.config.method}:${response.config.url}:${JSON.stringify(response.config.params || {})}`
      setCache(cacheKey, response.data, response.config.cacheTTL || 5 * 60 * 1000)
    }
    return response
  },
  (error) => {
    if (error.__fromCache) {
      return Promise.resolve({ data: error.data, __fromCache: true })
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
      return Promise.reject(error)
    }

    if (!error.response && !isOnline()) {
      return Promise.reject(new Error('Tidak ada koneksi internet. Periksa koneksi Anda.'))
    }

    return Promise.reject(error)
  }
)

export function withCache(config, ttl) {
  return { ...config, useCache: true, cacheTTL: ttl }
}

export default http
