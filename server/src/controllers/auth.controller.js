import * as auth from '../services/auth.service.js'
import { signToken } from '../utils/jwt.js'

export async function register(req, res) {
  const user = await auth.register(req.body)
  res.status(201).json({ user, token: signToken(user.id) })
}

export async function login(req, res) {
  const user = await auth.login(req.body)
  res.json({ user, token: signToken(user.id) })
}

export function me(req, res) {
  res.json({ user: req.user })
}
