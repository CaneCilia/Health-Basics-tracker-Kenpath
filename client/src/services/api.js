import axios from 'axios'
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})
export const sessionKey = 'health.token'
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(sessionKey)
  if (token && !['/auth/login', '/auth/register'].includes(config.url))
    config.headers.Authorization = 'Bearer ' + token
  return config
})
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const token = sessionStorage.getItem(sessionKey)
    if (
      token &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === 'Bearer ' + token
    )
      window.dispatchEvent(new Event('session-expired'))
    return Promise.reject(error)
  },
)
