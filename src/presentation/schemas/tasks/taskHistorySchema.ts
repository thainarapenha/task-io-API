import { z } from "zod"
import { TASK_ROOMS } from "@/domain/entities/Task"

const dateQuery = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
  }, "Invalid date.")

const positiveInteger = z.string().regex(/^\d+$/, "Must be a positive integer.").transform(Number)

export const taskHistorySchema = z.object({
  from: dateQuery.transform((value) => new Date(`${value}T00:00:00.000Z`)).optional(),
  to: dateQuery.transform((value) => new Date(`${value}T23:59:59.999Z`)).optional(),
  responsibleMemberId: z.string().trim().min(1).optional(),
  room: z.enum(TASK_ROOMS).optional(),
  taskId: z.string().trim().min(1).optional(),
  page: positiveInteger.default(1),
  limit: positiveInteger.default(30),
}).superRefine((value, context) => {
  if (value.from && value.to && value.from > value.to) {
    context.addIssue({
      code: "custom",
      path: ["from"],
      message: "from must be before or equal to to.",
    })
  }

  if (value.page < 1) {
    context.addIssue({ code: "custom", path: ["page"], message: "Must be at least 1." })
  }

  if (value.limit < 1 || value.limit > 100) {
    context.addIssue({ code: "custom", path: ["limit"], message: "Must be between 1 and 100." })
  }
})

export type TaskHistoryQuery = z.infer<typeof taskHistorySchema>
