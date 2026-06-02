import http, { withCache } from './http'

export const bengkelAPI = {
  list: (params) => http.get('/bengkel', { params, ...withCache({}, 2 * 60 * 1000) }),
  getById: (id) => http.get(`/bengkel/${id}`, withCache({}, 2 * 60 * 1000)),
  create: (data) => http.post('/bengkel', data),
  update: (id, data) => http.put(`/bengkel/${id}`, data),
  delete: (id) => http.delete(`/bengkel/${id}`),
  nearby: (params) => http.get('/bengkel/nearby', { params }),
  uploadFoto: (id, formData) =>
    http.post(`/bengkel/${id}/foto`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteFoto: (id) => http.post(`/bengkel/${id}/foto`),
  getMy: () => http.get('/owner/bengkel'),
}
