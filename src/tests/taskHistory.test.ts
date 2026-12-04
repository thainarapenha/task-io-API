import assert from "node:assert/strict"
import test from "node:test"
import { ListTaskHistoryUseCase } from "@/application/use-cases/tasks/ListTaskHistoryUseCase"
import { PrismaTaskRepository } from "@/infrastructure/database/PrismaTaskRepository"
import { presentTaskHistoryOccurrence } from "@/presentation/presenters/taskHistoryPresenter"

const baseFilters = { page: 1, limit: 30 }

function occurrenceRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "occurrence-1",
    taskId: null,
    scheduledDate: new Date("2026-01-20T00:00:00.000Z"),
    status: "completed",
    completedAt: new Date("2026-01-20T18:30:00.000Z"),
    createdAt: new Date("2026-01-19T00:00:00.000Z"),
    updatedAt: new Date("2026-01-20T18:30:00.000Z"),
    apartmentId: "apartment-1",
    taskDescription: "Limpar a cozinha",
    taskRoom: "kitchen",
    responsibleMemberIdSnapshot: "member-1",
    responsibleUserIdSnapshot: "user-1",
    responsibleNameSnapshot: "Maria",
    ...overrides,
  }
}

function repositoryWithQueryCapture(rows = [occurrenceRow()]) {
  let query: any

  const matchesWhere = (row: ReturnType<typeof occurrenceRow>, where: any) => {
    const range = where.scheduledDate
    if (!range) return true
    if (range.gte && row.scheduledDate < range.gte) return false
    if (range.lte && row.scheduledDate > range.lte) return false
    return true
  }

  const prisma = {
    taskOccurrence: {
      findMany: async (args: unknown) => {
        query = args
        return rows.filter((row) => matchesWhere(row, (args as any).where))
      },
      count: async () => rows.filter((row) => matchesWhere(row, query.where)).length,
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations),
  }

  return {
    repository: new PrismaTaskRepository(prisma as never),
    getQuery: () => query,
  }
}

test("lists only completed occurrences scoped to the authenticated apartment", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  const result = await repository.findCompletedOccurrencesByApartmentId("apartment-1", baseFilters)

  assert.equal(result.items.length, 1)
  assert.deepEqual(getQuery().where, { apartmentId: "apartment-1", status: "completed" })
  assert.equal(getQuery().skip, 0)
  assert.equal(getQuery().take, 30)
})

test("does not use Task relation and includes an orphan occurrence", async () => {
  const { repository } = repositoryWithQueryCapture([occurrenceRow({ taskId: null })])
  const result = await repository.findCompletedOccurrencesByApartmentId("apartment-1", baseFilters)

  assert.equal(result.items[0].taskId, null)
})

test("keeps the completed status predicate, excluding pending and cancelled records", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", baseFilters)

  assert.equal(getQuery().where.status, "completed")
  assert.equal(getQuery().where.task, undefined)
})

test("keeps completedAt null when no period filter is provided", async () => {
  const { repository } = repositoryWithQueryCapture([occurrenceRow({ completedAt: null })])
  const result = await repository.findCompletedOccurrencesByApartmentId("apartment-1", baseFilters)

  assert.equal(result.items[0].completedAt, null)
})

test("filters by the scheduledDate period", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  const from = new Date("2026-01-01T00:00:00.000Z")
  const to = new Date("2026-01-31T23:59:59.999Z")
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", { ...baseFilters, from, to })

  assert.deepEqual(getQuery().where.scheduledDate, { gte: from, lte: to })
})

test("supports a single scheduled day with inclusive boundaries", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  const from = new Date("2026-11-04T00:00:00.000Z")
  const to = new Date("2026-11-04T23:59:59.999Z")
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", { ...baseFilters, from, to })

  assert.deepEqual(getQuery().where.scheduledDate, { gte: from, lte: to })
})

test("finds an occurrence by scheduled date, not by completed date", async () => {
  const row = occurrenceRow({
    scheduledDate: new Date("2026-11-04T00:00:00.000Z"),
    completedAt: new Date("2026-11-05T18:30:00.000Z"),
  })
  const repository = repositoryWithQueryCapture([row]).repository

  const scheduledDay = await repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    from: new Date("2026-11-04T00:00:00.000Z"),
    to: new Date("2026-11-04T23:59:59.999Z"),
  })
  const completedDay = await repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    from: new Date("2026-11-05T00:00:00.000Z"),
    to: new Date("2026-11-05T23:59:59.999Z"),
  })

  assert.equal(scheduledDay.items.length, 1)
  assert.equal(completedDay.items.length, 0)
})

test("supports only from and only to scheduled-date filters", async () => {
  const fromQuery = repositoryWithQueryCapture()
  await fromQuery.repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    from: new Date("2026-11-04T00:00:00.000Z"),
  })
  assert.deepEqual(fromQuery.getQuery().where.scheduledDate, {
    gte: new Date("2026-11-04T00:00:00.000Z"),
  })

  const toQuery = repositoryWithQueryCapture()
  await toQuery.repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    to: new Date("2026-11-06T23:59:59.999Z"),
  })
  assert.deepEqual(toQuery.getQuery().where.scheduledDate, {
    lte: new Date("2026-11-06T23:59:59.999Z"),
  })
})

test("applies responsible member, room, and original task filters", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture([occurrenceRow({ taskRoom: "other" })])
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    responsibleMemberId: "member-1",
    room: "other",
    taskId: "task-1",
  })

  assert.equal(getQuery().where.responsibleMemberIdSnapshot, "member-1")
  assert.equal(getQuery().where.taskRoom, "other")
  assert.equal(getQuery().where.taskId, "task-1")
})

test("uses database ordering and pagination", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", { page: 2, limit: 10 })

  assert.deepEqual(getQuery().orderBy, { scheduledDate: "desc" })
  assert.equal(getQuery().skip, 10)
  assert.equal(getQuery().take, 10)
})

test("returns total pages from the use case", async () => {
  const useCase = new ListTaskHistoryUseCase(
    {
      findCompletedOccurrencesByApartmentId: async () => ({ items: [], total: 31 }),
    } as never,
    { findByUserId: async () => ({ id: "member-1", apartmentId: "apartment-1" }) } as never,
  )

  const result = await useCase.execute("user-1", { page: 2, limit: 30 })
  assert.equal(result.totalPages, 2)
})

test("defaults history to the authenticated member", async () => {
  let receivedFilters: any
  const useCase = new ListTaskHistoryUseCase(
    {
      findCompletedOccurrencesByApartmentId: async (_apartmentId: string, filters: any) => {
        receivedFilters = filters
        return { items: [], total: 0 }
      },
    } as never,
    { findByUserId: async () => ({ id: "member-1", apartmentId: "apartment-1" }) } as never,
  )

  await useCase.execute("user-1", baseFilters)

  assert.equal(receivedFilters.responsibleMemberId, "member-1")
})

test("allows history for another member in the authenticated apartment", async () => {
  let receivedFilters: any
  const useCase = new ListTaskHistoryUseCase(
    {
      findCompletedOccurrencesByApartmentId: async (_apartmentId: string, filters: any) => {
        receivedFilters = filters
        return { items: [], total: 0 }
      },
    } as never,
    {
      findByUserId: async () => ({ id: "member-1", apartmentId: "apartment-1" }),
      findById: async () => ({ id: "member-2", apartmentId: "apartment-1" }),
    } as never,
  )

  await useCase.execute("user-1", {
    ...baseFilters,
    responsibleMemberId: "member-2",
  })

  assert.equal(receivedFilters.responsibleMemberId, "member-2")
})

test("rejects a nonexistent history member filter", async () => {
  const useCase = new ListTaskHistoryUseCase(
    {} as never,
    {
      findByUserId: async () => ({ id: "member-1", apartmentId: "apartment-1" }),
      findById: async () => null,
    } as never,
  )

  await assert.rejects(
    () => useCase.execute("user-1", { ...baseFilters, responsibleMemberId: "missing-member" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "Apartment member not found." && error.statusCode === 404,
  )
})

test("rejects a history member filter from another apartment", async () => {
  const useCase = new ListTaskHistoryUseCase(
    {} as never,
    {
      findByUserId: async () => ({ id: "member-1", apartmentId: "apartment-1" }),
      findById: async () => ({ id: "member-2", apartmentId: "apartment-2" }),
    } as never,
  )

  await assert.rejects(
    () => useCase.execute("user-1", { ...baseFilters, responsibleMemberId: "member-2" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "Member does not belong to your apartment." && error.statusCode === 403,
  )
})

test("does not allow the client to choose the apartment", async () => {
  const received: unknown[] = []
  const useCase = new ListTaskHistoryUseCase(
    {
      findCompletedOccurrencesByApartmentId: async (apartmentId: string) => {
        received.push(apartmentId)
        return { items: [], total: 0 }
      },
    } as never,
    { findByUserId: async () => ({ id: "member-1", apartmentId: "authenticated-apartment" }) } as never,
  )

  await useCase.execute("user-1", baseFilters)
  assert.deepEqual(received, ["authenticated-apartment"])
})

test("combines scheduled-date and responsible-member filters", async () => {
  const { repository, getQuery } = repositoryWithQueryCapture()
  await repository.findCompletedOccurrencesByApartmentId("apartment-1", {
    ...baseFilters,
    from: new Date("2026-11-04T00:00:00.000Z"),
    to: new Date("2026-11-06T23:59:59.999Z"),
    responsibleMemberId: "member-1",
  })

  assert.deepEqual(getQuery().where.scheduledDate, {
    gte: new Date("2026-11-04T00:00:00.000Z"),
    lte: new Date("2026-11-06T23:59:59.999Z"),
  })
  assert.equal(getQuery().where.responsibleMemberIdSnapshot, "member-1")
})

test("rejects users without an apartment membership", async () => {
  const useCase = new ListTaskHistoryUseCase({} as never, { findByUserId: async () => null } as never)

  await assert.rejects(
    () => useCase.execute("user-1", baseFilters),
    (error: Error & { statusCode?: number }) => error.statusCode === 403,
  )
})

test("presents snapshot fields while preserving nullable taskId and completedAt", () => {
  const result = presentTaskHistoryOccurrence({
    id: "occurrence-1",
    taskId: null,
    scheduledDate: new Date("2026-01-20T00:00:00.000Z"),
    status: "completed",
    completedAt: null,
    createdAt: new Date("2026-01-19T00:00:00.000Z"),
    updatedAt: new Date("2026-01-20T00:00:00.000Z"),
    apartmentId: "apartment-1",
    taskDescription: "Limpar a cozinha",
    taskRoom: "kitchen",
    responsibleMemberIdSnapshot: "member-1",
    responsibleUserIdSnapshot: "user-1",
    responsibleNameSnapshot: "Maria",
  } as never)

  assert.deepEqual(result, {
    id: "occurrence-1",
    taskId: null,
    description: "Limpar a cozinha",
    room: "kitchen",
    responsible: { memberId: "member-1", userId: "user-1", name: "Maria" },
    apartmentId: "apartment-1",
    scheduledDate: "2026-01-20",
    completedAt: null,
  })
})
