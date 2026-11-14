import assert from "node:assert/strict"
import test from "node:test"

import { LeaveApartmentUseCase } from "@/application/use-cases/apartments/LeaveApartmentUseCase"

const member = {
  id: "member-1",
  userId: "user-1",
  apartmentId: "apartment-1",
  role: "member" as const,
}

test("allows a common member to leave using the authenticated membership", async () => {
  let deletedId = ""
  const useCase = new LeaveApartmentUseCase({
    findByUserId: async (userId: string) => {
      assert.equal(userId, "user-1")
      return member
    },
    deleteById: async (memberId: string) => {
      deletedId = memberId
    },
  } as never)

  await useCase.execute("user-1")

  assert.equal(deletedId, "member-1")
})

test("rejects a user without an apartment", async () => {
  const useCase = new LeaveApartmentUseCase({
    findByUserId: async () => null,
  } as never)

  await assert.rejects(
    () => useCase.execute("user-without-apartment"),
    (error: Error & { statusCode?: number }) =>
      error.message === "User is not associated with an apartment." && error.statusCode === 403,
  )
})

test("rejects an admin before administration is transferred", async () => {
  const useCase = new LeaveApartmentUseCase({
    findByUserId: async () => ({ ...member, role: "admin" as const }),
    findByApartmentId: async () => [
      { ...member, role: "admin" as const },
      { ...member, id: "member-2", userId: "user-2" },
    ],
    deleteById: async () => assert.fail("admin must not be deleted"),
  } as never)

  await assert.rejects(
    () => useCase.execute("user-1"),
    (error: Error & { statusCode?: number }) =>
      error.message === "The apartment admin must transfer administration before leaving." && error.statusCode === 409,
  )
})

test("rejects the only admin without attempting a deletion", async () => {
  let deleteAttempts = 0
  const useCase = new LeaveApartmentUseCase({
    findByUserId: async () => ({ ...member, role: "admin" as const }),
    findByApartmentId: async () => [{ ...member, role: "admin" as const }],
    deleteById: async () => {
      deleteAttempts += 1
    },
  } as never)

  await assert.rejects(
    () => useCase.execute("user-1"),
    (error: Error & { statusCode?: number }) =>
      error.message === "The apartment admin cannot leave as the only member." && error.statusCode === 409,
  )
  assert.equal(deleteAttempts, 0)
})

test("allows the former admin to leave after administration is transferred", async () => {
  let deletedId = ""
  const useCase = new LeaveApartmentUseCase({
    findByUserId: async () => member,
    deleteById: async (memberId: string) => {
      deletedId = memberId
    },
  } as never)

  await useCase.execute("user-1")

  assert.equal(deletedId, "member-1")
})
