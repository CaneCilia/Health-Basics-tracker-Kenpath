import { ApiError } from '../utils/ApiError.js'

export function validate(schema, message = () => 'Invalid email, password or unexpected fields') {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) throw new ApiError(400, message(result.error))
    req.body = result.data
    next()
  }
}
