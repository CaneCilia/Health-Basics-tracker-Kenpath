import { db } from '../config/database.js'
import { ApiError } from '../utils/ApiError.js'


export function create(userId, data) {
  return db.glucoseReading.create({ data: { ...data, userId } })
}

export function list(userId) {
  return db.glucoseReading.findMany({
    where: { userId },
    orderBy: [{ readingDate: 'desc' }, { timeSlot: 'asc' }],
  })
}

export function get(userId, id) {
  return db.glucoseReading.findUniqueOrThrow({ where: { id, userId } })
}

export function update(userId, id, data) {
  return db.glucoseReading.update({ where: { id, userId }, data })
}

export function remove(userId, id) {
  return db.glucoseReading.delete({ where: { id, userId } })
}
