import assert from "node:assert/strict"
import test from "node:test"

import { AppError } from "@/application/errors/AppError"
import { GetAuthenticatedUserUseCase } from "@/application/use-cases/users/GetAuthenticatedUserUseCase"

test("returns only the authenticated user's public profile data", async () => {
  let receivedUserId = ""
  const useCase = new GetAuthenticatedUserUseCase({
    findByUserId: async (userId: string) => {
      receivedUserId = userId

      return {
        id: "user-id",
        name: "Nome do usuário",
        email: "email@exemplo.com",
        passwordHash: "should-not-be-returned",
        googleId: "should-not-be-returned",
        createdAt: new Date("2026-11-13T12:00:00.000Z"),
        updatedAt: new Date("2026-11-13T12:00:00.000Z"),
      }
    },
  } as never)

  const result = await useCase.execute({ userId: "authenticated-user-id" })

  assert.equal(receivedUserId, "authenticated-user-id")
  assert.deepEqual(result, {
    id: "user-id",
    name: "Nome do usuário",
    email: "email@exemplo.com",
    createdAt: new Date("2026-11-13T12:00:00.000Z"),
  })
  assert.equal("passwordHash" in result, false)
  assert.equal("googleId" in result, false)
})

test("returns a not-found error when the authenticated user does not exist", async () => {
  const useCase = new GetAuthenticatedUserUseCase({
    findByUserId: async () => null,
  } as never)

  await assert.rejects(
    () => useCase.execute({ userId: "missing-user-id" }),
    (error: unknown) => {
      assert(error instanceof AppError)
      assert.equal(error.statusCode, 404)
      assert.equal(error.message, "User not found.")
      return true
    },
  )
})
