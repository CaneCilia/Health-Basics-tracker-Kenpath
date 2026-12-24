import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const claims = { issuer: 'health-tracker', audience: 'health-api' }

export function signToken(id) {
  return jwt.sign({}, env.JWT_SECRET, {
    ...claims, algorithm: 'HS256', subject: String(id), expiresIn: env.JWT_EXPIRES_IN,
  })
}

export function verifyToken(token) {
  const { sub, exp } = jwt.verify(token, env.JWT_SECRET, { ...claims, algorithms: ['HS256'] })
  if (!Number.isInteger(exp) || !/^[1-9]\d*$/.test(sub) || Number(sub) > 2147483647) {
    throw new Error('Invalid claims')
  }
  return Number(sub)
}
