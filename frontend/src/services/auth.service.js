import http from './http'

export const authAPI = {
  register: (data) => http.post('/auth/register', data),
  login: (data) => http.post('/auth/login', data),
  getProfile: () => http.get('/auth/me'),
  updateProfile: (data) => http.put('/auth/me', data),
}
