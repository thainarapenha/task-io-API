import assert from "node:assert/strict"
import test from "node:test"

import { PrismaApartmentMemberRepository } from "@/infrastructure/database/PrismaApartmentMemberRepository"

test("removing a member only unassigns tasks and preserves occurrence history in one transaction", async () => {
  const calls: string[] = []
  let transactionCallback: ((tx: any) => Promise<void>) | undefined

  const prisma = {
    $transaction: async (callback: (tx: any) => Promise<void>) => {
      transactionCallback = callback
      await callback({
        apartmentMember: {
          findUnique: async () => {
            calls.push("find-member")
            return {
              id: "member-1",
              user: { name: "Maria" },
            }
          },
          delete: async ({ where }: any) => {
            calls.push(`delete-member:${where.id}`)
          },
        },
        task: {
          updateMany: async ({ where, data }: any) => {
            calls.push(`unassign:${where.responsibleMemberId}:${data.responsibleMemberId}`)
          },
        },
      })
    },
  }

  await new PrismaApartmentMemberRepository(prisma as never).deleteById("member-1")

  assert.ok(transactionCallback)
  assert.deepEqual(calls, [
    "find-member",
    "unassign:member-1:null",
    "delete-member:member-1",
  ])
  assert.equal(calls.some((call) => call.includes("occurrence")), false)
})

test("propagates a deletion failure so the database transaction can roll back", async () => {
  let transactionStarted = false
  const prisma = {
    $transaction: async (callback: (tx: any) => Promise<void>) => {
      transactionStarted = true
      await callback({
        apartmentMember: {
          findUnique: async () => ({ id: "member-1", user: { name: "Maria" } }),
          delete: async () => {
            throw new Error("delete failed")
          },
        },
        task: {
          updateMany: async () => undefined,
        },
      })
    },
  }

  await assert.rejects(
    () => new PrismaApartmentMemberRepository(prisma as never).deleteById("member-1"),
    { message: "delete failed" },
  )
  assert.equal(transactionStarted, true)
})
