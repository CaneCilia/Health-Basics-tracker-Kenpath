import { api } from './api'
export const getReport = (type, date) =>
  api.get('/reports', { params: { type, date } })
