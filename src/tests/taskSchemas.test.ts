import assert from "node:assert/strict"
import test from "node:test"
import { TASK_ROOMS } from "@/domain/entities/Task"
import { createTaskSchema } from "@/presentation/schemas/tasks/createTaskSchema"
import { taskHistorySchema } from "@/presentation/schemas/tasks/taskHistorySchema"
import { updateTaskSchema } from "@/presentation/schemas/tasks/updateTaskSchema"

const baseCreatePayload = {
  description: "Organizar a casa inteira",
  scheduledDate: "2026-12-04",
  recurrenceIntervalWeeks: 2,
}

test("accepts every supported room when creating a task", () => {
  for (const room of TASK_ROOMS) {
    const result = createTaskSchema.safeParse({ ...baseCreatePayload, room })
    assert.equal(result.success, true, `room ${room} should be accepted`)
  }
})

test("rejects an invalid room when creating a task", () => {
  const result = createTaskSchema.safeParse({ ...baseCreatePayload, room: "office" })
  assert.equal(result.success, false)
})

test("accepts a freely typed title through description and preserves recurrence", () => {
  const result = createTaskSchema.parse({
    ...baseCreatePayload,
    room: "laundry_area",
    description: "  Separar roupas delicadas e lavar os panos  ",
  })

  assert.equal(result.description, "Separar roupas delicadas e lavar os panos")
  assert.equal(result.recurrenceIntervalWeeks, 2)
  assert.equal(result.scheduledDate.toISOString(), "2026-12-04T00:00:00.000Z")
})

test("accepts every supported room in update and history filters", () => {
  for (const room of TASK_ROOMS) {
    assert.equal(updateTaskSchema.safeParse({
      room,
      description: "Tarefa atualizada",
      recurrenceIntervalWeeks: null,
    }).success, true, `room ${room} should be accepted for update`)

    assert.equal(taskHistorySchema.safeParse({ room }).success, true, `room ${room} should be accepted in history`)
  }
})
