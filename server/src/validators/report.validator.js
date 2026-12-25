import { z } from 'zod'
import { dateOnly } from '../utils/date.js'
import { ApiError } from '../utils/ApiError.js'

const querySchema = z.strictObject({
  type: z.enum(['daily', 'mtd', 'monthly']),
  date: z.iso.date().refine(value => !value.startsWith('0000') && value <= dateOnly(new Date())),
}).refine(({ type, date }) => type !== 'monthly' || date >= '0001-02-01', { path: ['date'] })

export function parseReportQuery(query) {
  const result = querySchema.safeParse(query)
  if (!result.success) {
    const field = result.error.issues[0].path[0]
    if (field === 'date') throw new ApiError(400, 'Select a valid YYYY-MM-DD date through today (UTC).')
    throw new ApiError(400, 'Provide only type (daily, mtd or monthly) and date.')
  }
  return result.data
}
