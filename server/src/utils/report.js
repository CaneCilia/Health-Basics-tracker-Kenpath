import { TimeSlot } from '@prisma/client'

export function summarize(rows) {
  const values = rows.map(row => row.valueMgDl)
  const total = values.length
  const sum = values.reduce((acc, value) => acc + value, 0)
  return {
    highest: total ? Math.max(...values) : null,
    lowest: total ? Math.min(...values) : null,
    average: total ? Math.round(sum * 10 / total) / 10 : null,
    total,
  }
}

export function dailySlots(rows) {
  const slots = Object.fromEntries(Object.values(TimeSlot).map(slot => [slot, null]))
  for (const row of rows) slots[row.timeSlot] = row.valueMgDl
  return slots
}
