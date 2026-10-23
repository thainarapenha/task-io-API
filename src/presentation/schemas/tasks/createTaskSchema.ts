import { z } from "zod"

const scheduledDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((value) => new Date(`${value}T00:00:00.000Z`))

export const createTaskSchema = z.object({
  room: z.enum(["living_room", "kitchen", "bedroom", "bathroom"]),
  description: z.string().trim().min(1),
  scheduledDate,
  recurrenceIntervalWeeks: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
})
