import bcrypt from 'bcrypt'
import { db } from '../config/database.js'
import { ApiError } from '../utils/ApiError.js'

const fields = { id: true, email: true, createdAt: true }

export async function register({ email, password }) {
  const passwordHash = await bcrypt.hash(password, 12)
  try {
    return await db.user.create({ data: { email, passwordHash }, select: fields })
  } catch (error) {
    if (error.code === 'P2002') throw new ApiError(409, 'Email already registered')
    throw error
  }
}
