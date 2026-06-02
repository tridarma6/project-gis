import http, { withCache } from './http'

export const statsAPI = {
  get: () => http.get('/stats', withCache({}, 5 * 60 * 1000)),
}
