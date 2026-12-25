import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { report } from '../controllers/report.controller.js'

export const reportRouter = Router()
reportRouter.get('/', authenticate, report)
