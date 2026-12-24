import { api } from './api'
export const listReadings = () => api.get('/readings')
export const saveReading = (id, data) =>
  id ? api.patch('/readings/' + id, data) : api.post('/readings', data)
export const deleteReading = (id) => api.delete('/readings/' + id)
