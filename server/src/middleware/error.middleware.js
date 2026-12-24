import { ApiError } from '../utils/ApiError.js'

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof ApiError) return res.status(error.status).json({ error: error.message })
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Invalid request' })
  }
  res.status(500).json({ error: 'Internal server error' })
}
