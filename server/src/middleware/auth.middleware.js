import { db } from '../config/database.js'
import { verifyToken } from '../utils/jwt.js'
import { ApiError } from '../utils/ApiError.js'

export async function authenticate(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '')
  const unauthorized = new ApiError(401, 'Authentication required')
  if (!match) throw unauthorized
  let id
  try {
    id = verifyToken(match[1])
  } catch {
    throw unauthorized
  }

  req.user = await db.user.findUnique({
    where: { id }, select: { id: true, email: true, createdAt: true },
  })
  if (!req.user) throw unauthorized
  next()
}
