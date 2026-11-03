import assert from "node:assert/strict"
import test from "node:test"
import { addWeeks, calendarDate, generationWindow } from "@/application/services/taskDates"

test("calendarDate keeps the Fortaleza calendar day around UTC midnight", () => {
  assert.equal(calendarDate(new Date("2026-01-01T02:59:59.999Z")).toISOString(), "2025-12-31T00:00:00.000Z")
  assert.equal(calendarDate(new Date("2026-01-01T03:00:00.000Z")).toISOString(), "2026-01-01T00:00:00.000Z")
})

test("generationWindow includes exactly eight calendar weeks", () => {
  const today = new Date("2026-01-01T00:00:00.000Z")
  const window = generationWindow(today)
  assert.equal(window.today.toISOString(), today.toISOString())
  assert.equal(window.end.toISOString(), "2026-02-26T00:00:00.000Z")
  assert.equal(addWeeks(window.today, 8).toISOString(), window.end.toISOString())
})
