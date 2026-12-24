export function dateOnly(date) {
  return date.toISOString().slice(0, 10)
}

export function reportRange(type, date) {
  const start = new Date(date)
  const end = new Date(date)
  if (type !== 'daily') start.setUTCDate(1)
  if (type === 'monthly') {
    end.setUTCDate(0)
    start.setUTCMonth(start.getUTCMonth() - 1)
  }
  return { start, end }
}
