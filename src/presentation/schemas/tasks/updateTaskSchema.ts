import { z } from "zod"
import { TASK_ROOMS } from "@/domain/entities/Task"

export const updateTaskSchema = z.object({
  room: z.enum(TASK_ROOMS),
  description: z.string().trim().min(1),
  recurrenceIntervalWeeks: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
})
