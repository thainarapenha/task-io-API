import assert from "node:assert/strict"
import test from "node:test"
import { ListTasksUseCase } from "@/application/use-cases/tasks/ListTasksUseCase"
import { UpdateOccurrenceUseCase } from "@/application/use-cases/tasks/UpdateOccurrenceUseCase"

const member = { id: "member-1", apartmentId: "apartment-1" }

test("listing generates the rolling window before reading tasks", async () => {
  const calls: string[] = []
  const taskRepository = {
    ensureOccurrences: async (_apartmentId: string, today: Date, end: Date) => {
      calls.push(`ensure:${today.toISOString()}:${end.toISOString()}`)
    },
    findByResponsibleMemberId: async (responsibleMemberId: string, apartmentId: string) => {
      assert.equal(responsibleMemberId, "member-1")
      assert.equal(apartmentId, "apartment-1")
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

test("listing returns only tasks assigned to the authenticated member", async () => {
  const tasks = [
    { id: "task-for-member-1", responsibleMemberId: "member-1" },
  ]
  const useCase = new ListTasksUseCase(
    {
      ensureOccurrences: async () => undefined,
      findByResponsibleMemberId: async (responsibleMemberId: string, apartmentId: string) => {
        assert.equal(responsibleMemberId, "member-1")
        assert.equal(apartmentId, "apartment-1")
        return tasks
      },
    } as never,
    { findByUserId: async () => member } as never,
  )

  const result = await useCase.execute("user-1")

  assert.deepEqual(result, tasks)
  assert.equal(result.some((task) => task.responsibleMemberId !== "member-1"), false)
})

test("listing rejects users without an apartment membership", async () => {
  const useCase = new ListTasksUseCase({} as never, { findByUserId: async () => null } as never)

  await assert.rejects(
    () => useCase.execute("user-without-apartment"),
    (error: Error & { statusCode?: number }) =>
      error.message === "User is not associated with an apartment." && error.statusCode === 403,
  )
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
