import * as readings from '../services/reading.service.js'
import { dateOnly } from '../utils/date.js'

function format({ id, valueMgDl, timeSlot, readingDate, createdAt }) {
  return { id, valueMgDl, timeSlot, readingDate: dateOnly(readingDate), createdAt }
}

export async function create(req, res) {
  const row = await readings.create(req.user.id, req.body)
  res.status(201).json({ reading: format(row) })
}
