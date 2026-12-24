export function dateOnly(date) {
  return date.toISOString().slice(0, 10)
}

export function reportRange(type, date) {
  const start = new Date(date)
  const end = new Date(date)
  return { start, end }
}
