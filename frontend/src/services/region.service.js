import http, { withCache } from './http'

export const regionAPI = {
  getProvinces: () => http.get('/regions/provinces', withCache({}, 30 * 60 * 1000)),
  getCities: (provinceId) => http.get(`/regions/${provinceId}/cities`, withCache({}, 30 * 60 * 1000)),
  getDistricts: (cityId) => http.get(`/regions/${cityId}/districts`, withCache({}, 30 * 60 * 1000)),
  getById: (id) => http.get(`/regions/${id}`, withCache({}, 30 * 60 * 1000)),
  getParentChain: (regionId) => http.get(`/regions/${regionId}/chain`, withCache({}, 30 * 60 * 1000)),
}
