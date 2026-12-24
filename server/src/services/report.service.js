import { db } from '../config/database.js'
import { dateOnly, reportRange } from '../utils/date.js'
import { dailySlots, summarize } from '../utils/report.js'

export async function getReport(userId, { type, date }) {
  const { start, end } = reportRange(type, date)
  // At most 31 days × four slots. One query keeps daily slots and statistics consistent.
  const rows = await db.glucoseReading.findMany({
    where: { userId, readingDate: { gte: start, lte: end } },
    select: { valueMgDl: true, timeSlot: true },
  })
  const report = {
    type, date, startDate: dateOnly(start), endDate: dateOnly(end),
    ...summarize(rows),
  }
  if (type === 'daily') report.slots = dailySlots(rows)
  if (!rows.length) report.message = 'No readings recorded for this period.'
  return report
}
