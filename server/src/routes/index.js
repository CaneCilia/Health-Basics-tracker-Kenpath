import { authRouter } from './auth.routes.js'
import { readingRouter } from './reading.routes.js'
import { reportRouter } from './report.routes.js'
import { Router } from 'express'
import { db } from '../config/database.js'

export const router = Router()
router.get('/health', async (req, res) => {
  try {
    await db.$queryRaw`SELECT 1`
    res.json({ status: 'ok' })
  } catch {
    res.status(503).json({ status: 'unavailable' })
  }
})
router.use('/auth', authRouter)
router.use('/readings', readingRouter)
router.use('/reports', reportRouter)
