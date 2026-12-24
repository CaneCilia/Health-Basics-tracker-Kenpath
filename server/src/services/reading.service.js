import { db } from '../config/database.js'
import { ApiError } from '../utils/ApiError.js'

async function perform(operation) {
  try {
    return await operation
  } catch (error) {
    if (error.code === 'P2002') throw new ApiError(409, 'A reading already exists for this date and time slot.')
    if (error.code === 'P2025') throw new ApiError(404, 'Reading not found.')
    throw error
  }
}

export function create(userId, data) {
  return perform(db.glucoseReading.create({ data: { ...data, userId } }))
}

export function list(userId) {
  return db.glucoseReading.findMany({
    where: { userId },
    orderBy: [{ readingDate: 'desc' }, { timeSlot: 'asc' }],
  })
}

export function get(userId, id) {
  return perform(db.glucoseReading.findUniqueOrThrow({ where: { id, userId } }))
}

export function update(userId, id, data) {
  return perform(db.glucoseReading.update({ where: { id, userId }, data }))
}

export function remove(userId, id) {
  return perform(db.glucoseReading.delete({ where: { id, userId } }))
}
