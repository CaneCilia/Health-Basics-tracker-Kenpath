import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import { createSchema, updateSchema, readingError } from '../validators/reading.validator.js'
import * as controller from '../controllers/reading.controller.js'
import { ApiError } from '../utils/ApiError.js'

export const readingRouter = Router()
readingRouter.use(authenticate, (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

readingRouter.param('id', (req, res, next, value) => {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
    throw new ApiError(400, 'Invalid reading ID.')
  }
  req.readingId = Number(value)
  next()
})

readingRouter.post('/', validate(createSchema, readingError), controller.create)
readingRouter.get('/', controller.list)
readingRouter.get('/:id', controller.get)
readingRouter.patch('/:id', validate(updateSchema, readingError), controller.update)
readingRouter.delete('/:id', controller.remove)
