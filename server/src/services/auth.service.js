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

// Keep bcrypt work comparable for unknown emails.
const fallback = bcrypt.hash('unused', 12)

export async function login({ email, password }) {
  const account = await db.user.findUnique({
    where: { email }, select: { ...fields, passwordHash: true },
  })
  const valid = await bcrypt.compare(password, account?.passwordHash ?? await fallback)
  if (!account || !valid) throw new ApiError(401, 'Invalid email or password')
  const { passwordHash, ...user } = account
  return user
}
