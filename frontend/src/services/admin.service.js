import http from './http'

export const adminAPI = {
  getDashboard: () => http.get('/admin/dashboard'),
  getBengkel: (params) => http.get('/admin/bengkel', { params }),
  getUsers: (params) => http.get('/admin/users', { params }),
  deleteUser: (id) => http.delete(`/admin/users/${id}`),
}
