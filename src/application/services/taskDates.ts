const PRODUCT_TIME_ZONE = "America/Fortaleza"

export function calendarDate(date: Date): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PRODUCT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return new Date(Date.UTC(Number(value.year), Number(value.month) - 1, Number(value.day)))
}

export function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + weeks * 7)
  return result
}

export function generationWindow(today = calendarDate(new Date())) {
  return { today, end: addWeeks(today, 8) }
}
