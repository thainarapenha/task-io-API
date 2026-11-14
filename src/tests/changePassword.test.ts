import assert from "node:assert/strict"
import test from "node:test"

import { ChangePasswordUseCase } from "@/application/use-cases/users/ChangePasswordUseCase"
import { JwtTokenService } from "@/infrastructure/services/JwtTokenService"
import { PrismaUserRepository } from "@/infrastructure/database/PrismaUserRepository"
import { changePasswordSchema } from "@/presentation/schemas/users/changePasswordSchema"
import { ChangePasswordController } from "@/presentation/controllers/users/ChangePasswordController"

const user = {
  id: "user-1",
  name: "Maria",
  email: "maria@example.com",
  passwordHash: "old-hash",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
}

function createUseCase(overrides: Record<string, unknown> = {}) {
  const calls: Array<unknown[]> = []
  const useCase = new ChangePasswordUseCase(
    {
      findByUserId: async () => user,
      updatePasswordHash: async (...args: unknown[]) => {
        calls.push(args)
      },
      ...overrides,
    } as never,
    {
      compare: async (password: string, hash: string) => {
        calls.push(["compare", password, hash])
        return password === "old-password"
      },
      hash: async (password: string) => {
        calls.push(["hash", password])
        return "new-hash"
      },
    },
  )

  return { useCase, calls }
}

test("schema rejects missing or invalid fields", () => {
  assert.equal(changePasswordSchema.safeParse({}).success, false)
  assert.equal(
    changePasswordSchema.safeParse({ currentPassword: "", newPassword: "short" }).success,
    false,
  )
})

test("schema rejects a new password above 72 UTF-8 bytes", () => {
  const password = "á".repeat(37)

  assert.equal(
    changePasswordSchema.safeParse({ currentPassword: "old-password", newPassword: password }).success,
    false,
  )
})

test("rejects a new password below 8 characters even without the controller", async () => {
  const { useCase } = createUseCase()

  await assert.rejects(
    () => useCase.execute({ userId: "user-1", currentPassword: "old-password", newPassword: "short" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "New password must have at least 8 characters." && error.statusCode === 400,
  )
})

test("rejects an unknown user", async () => {
  const { useCase } = createUseCase({ findByUserId: async () => null })

  await assert.rejects(
    () => useCase.execute({ userId: "missing-user", currentPassword: "old-password", newPassword: "new-password" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "User not found." && error.statusCode === 404,
  )
})

test("rejects accounts without a local password", async () => {
  const { useCase } = createUseCase({
    findByUserId: async () => ({ ...user, passwordHash: undefined }),
  })

  await assert.rejects(
    () => useCase.execute({ userId: "user-1", currentPassword: "old-password", newPassword: "new-password" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "User does not have a local password." && error.statusCode === 409,
  )
})

test("rejects an incorrect current password", async () => {
  const { useCase } = createUseCase()

  await assert.rejects(
    () => useCase.execute({ userId: "user-1", currentPassword: "wrong-password", newPassword: "new-password" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "Invalid current password." && error.statusCode === 401,
  )
})

test("rejects a new password equal to the current password", async () => {
  const { useCase } = createUseCase()

  await assert.rejects(
    () => useCase.execute({ userId: "user-1", currentPassword: "old-password", newPassword: "old-password" }),
    (error: Error & { statusCode?: number }) =>
      error.message === "The new password must differ from the current password." && error.statusCode === 409,
  )
})

test("changes the password and persists only the new hash", async () => {
  const { useCase, calls } = createUseCase()

  await useCase.execute({
    userId: "user-1",
    currentPassword: "old-password",
    newPassword: "new-password",
  })

  assert.deepEqual(calls, [
    ["compare", "old-password", "old-hash"],
    ["hash", "new-password"],
    ["user-1", "new-hash"],
  ])
})

test("repository updates only passwordHash for the authenticated user", async () => {
  let received: unknown
  const repository = new PrismaUserRepository({
    user: {
      update: async (args: unknown) => {
        received = args
      },
    },
  } as never)

  await repository.updatePasswordHash("user-1", "bcrypt-hash")

  assert.deepEqual(received, {
    where: { id: "user-1" },
    data: { passwordHash: "bcrypt-hash" },
  })
})

test("controller returns 204 without exposing password data", async () => {
  let received: unknown
  let statusCode = 0
  let sent = false
  const response = {
    status(code: number) {
      statusCode = code
      return this
    },
    send() {
      sent = true
      return this
    },
  }
  const controller = new ChangePasswordController({
    execute: async (request: unknown) => {
      received = request
    },
  } as never)

  await controller.handle(
    {
      userId: "authenticated-user",
      body: { currentPassword: "old-password", newPassword: "new-password" },
    } as never,
    response as never,
  )

  assert.equal(statusCode, 204)
  assert.equal(sent, true)
  assert.deepEqual(received, {
    userId: "authenticated-user",
    currentPassword: "old-password",
    newPassword: "new-password",
  })
})

test("does not invalidate the current JWT", async () => {
  const previousSecret = process.env.JWT_SECRET
  process.env.JWT_SECRET = "test-secret"

  try {
    const tokenService = new JwtTokenService()
    const token = tokenService.generate({ userId: "user-1" })
    const { useCase } = createUseCase()

    await useCase.execute({
      userId: "user-1",
      currentPassword: "old-password",
      newPassword: "new-password",
    })

    assert.equal(tokenService.verify<{ userId: string }>(token).userId, "user-1")
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET
    } else {
      process.env.JWT_SECRET = previousSecret
    }
  }
})
