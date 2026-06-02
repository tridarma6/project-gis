import http, { withCache } from './http'

export const categoryAPI = {
  getAll: () => http.get('/categories', withCache({}, 10 * 60 * 1000)),
  getById: (id) => http.get(`/categories/${id}`, withCache({}, 10 * 60 * 1000)),
  create: (data) => http.post('/admin/categories', data),
  update: (id, data) => http.put(`/admin/categories/${id}`, data),
  delete: (id) => http.delete(`/admin/categories/${id}`),
}
