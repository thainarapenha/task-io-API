import assert from "node:assert/strict"
import test from "node:test"
import { ListTasksUseCase } from "@/application/use-cases/tasks/ListTasksUseCase"
import { UpdateOccurrenceUseCase } from "@/application/use-cases/tasks/UpdateOccurrenceUseCase"

const member = { apartmentId: "apartment-1" }

test("listing generates the rolling window before reading tasks", async () => {
  const calls: string[] = []
  const taskRepository = {
    ensureOccurrences: async (_apartmentId: string, today: Date, end: Date) => {
      calls.push(`ensure:${today.toISOString()}:${end.toISOString()}`)
    },
    findByApartmentId: async () => {
      calls.push("find")
      return []
    },
  }
  const useCase = new ListTasksUseCase(
    taskRepository as never,
    { findByUserId: async () => member } as never,
  )

  await useCase.execute("user-1")

  assert.equal(calls.length, 2)
  assert.match(calls[0], /^ensure:/)
  assert.equal(calls[1], "find")
})

test("occurrence updates are scoped to the authenticated user's apartment", async () => {
  const received: unknown[] = []
  const useCase = new UpdateOccurrenceUseCase(
    {
      updateOccurrence: async (...args: unknown[]) => {
        received.push(args)
        return false
      },
    } as never,
    { findByUserId: async () => member } as never,
  )

  await assert.rejects(
    () => useCase.execute({ userId: "user-1", occurrenceId: "occurrence-from-other-apartment", status: "completed" }),
    (error: Error & { statusCode?: number }) => error.message === "Occurrence not found." && error.statusCode === 404,
  )
  assert.deepEqual(received, [["apartment-1", "occurrence-from-other-apartment", "completed"]])
})
