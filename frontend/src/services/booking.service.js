import http from './http'

export const bookingAPI = {
  create: (bengkelId, data) => http.post(`/bengkel/${bengkelId}/bookings`, data),
  getMy: (params) => http.get('/bookings', { params }),
  getById: (id) => http.get(`/bookings/${id}`),
  cancel: (id) => http.put(`/bookings/${id}/cancel`),
  getOwnerList: (params) => http.get('/owner/bookings', { params }),
  updateStatus: (id, data) => http.put(`/owner/bookings/${id}/status`, data),
}
