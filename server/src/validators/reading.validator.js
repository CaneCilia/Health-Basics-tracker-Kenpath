import { z } from 'zod'
import { TimeSlot } from '@prisma/client'
import { dateOnly } from '../utils/date.js'

export const createSchema = z.strictObject({
  valueMgDl: z.number().int().min(40).max(600),
  timeSlot: z.enum(TimeSlot),
  readingDate: z.iso.date()
    .refine(value => !value.startsWith('0000') && value <= dateOnly(new Date()))
    .transform(value => new Date(value + 'T00:00:00Z')),
})

export const updateSchema = createSchema.partial().refine(data => Object.keys(data).length > 0)

export function readingError(error) {
  const field = error.issues[0].path[0]
  if (field === 'valueMgDl') return 'Enter a whole glucose value from 40 to 600 mg/dL.'
  if (field === 'timeSlot') return 'Choose FASTING, BEFORE_MEAL, AFTER_MEAL or BEDTIME.'
  if (field === 'readingDate') return 'Use a valid YYYY-MM-DD date no later than today (UTC).'
  return 'Send only reading fields and include at least one value.'
}
