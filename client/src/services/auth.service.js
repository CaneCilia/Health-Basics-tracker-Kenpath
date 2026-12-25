import { api } from './api'
export const authenticate = (register, credentials) =>
  api.post(register ? '/auth/register' : '/auth/login', credentials)
export const currentUser = () => api.get('/auth/me')
