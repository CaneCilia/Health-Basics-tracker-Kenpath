export function dateOnly(date) {
  return date.toISOString().slice(0, 10)
}
