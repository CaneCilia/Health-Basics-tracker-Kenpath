import * as readings from '../services/reading.service.js'
import { dateOnly } from '../utils/date.js'

function format({ id, valueMgDl, timeSlot, readingDate, createdAt }) {
  return { id, valueMgDl, timeSlot, readingDate: dateOnly(readingDate), createdAt }
}

export async function create(req, res) {
  const row = await readings.create(req.user.id, req.body)
  res.status(201).json({ reading: format(row) })
}

export async function list(req, res) {
  const rows = await readings.list(req.user.id)
  res.json({ readings: rows.map(format) })
}

export async function get(req, res) {
  const row = await readings.get(req.user.id, req.readingId)
  res.json({ reading: format(row) })
}

export async function update(req, res) {
  const row = await readings.update(req.user.id, req.readingId, req.body)
  res.json({ reading: format(row) })
}

export async function remove(req, res) {
  await readings.remove(req.user.id, req.readingId)
  res.json({ message: 'Reading deleted.' })
}
