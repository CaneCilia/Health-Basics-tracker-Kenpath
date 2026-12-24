import { ApiError } from '../utils/ApiError.js'

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) throw new ApiError(400, 'Invalid email, password or unexpected fields')
    req.body = result.data
    next()
  }
}
