import { router } from './routes/index.js'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './config/env.js'
import { handleError } from './middleware/error.middleware.js'
import express from 'express'

export const app = express()
app.use(helmet())
app.use(cors({ origin: env.CLIENT_ORIGIN }))
app.use(express.json({ limit: '10kb' }))
app.use('/api', router)
app.use((req, res) => res.status(404).json({ error: 'Not found' }))
app.use(handleError)
