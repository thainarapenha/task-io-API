import { z } from "zod"
import { TASK_ROOMS } from "@/domain/entities/Task"

const scheduledDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((value) => new Date(`${value}T00:00:00.000Z`))

export const createTaskSchema = z.object({
  room: z.enum(TASK_ROOMS),
  description: z.string().trim().min(1),
  scheduledDate,
  recurrenceIntervalWeeks: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
})
