import http, { withCache } from './http'

export const reviewAPI = {
  getByBengkel: (id) => http.get(`/bengkel/${id}/reviews`, withCache({}, 2 * 60 * 1000)),
  create: (bengkelId, data) => http.post(`/bengkel/${bengkelId}/reviews`, data),
}
