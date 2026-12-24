import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { register, login, me } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { registerSchema, loginSchema } from '../validators/auth.validator.js'

export const authRouter = Router()
const limit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20,
  standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts' },
})

authRouter.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
authRouter.post('/register', limit, validate(registerSchema), register)
authRouter.post('/login', limit, validate(loginSchema), login)
authRouter.get('/me', authenticate, me)
