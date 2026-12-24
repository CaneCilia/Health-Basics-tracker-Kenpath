import { db } from '../config/database.js'
import { ApiError } from '../utils/ApiError.js'


export function create(userId, data) {
  return db.glucoseReading.create({ data: { ...data, userId } })
}
