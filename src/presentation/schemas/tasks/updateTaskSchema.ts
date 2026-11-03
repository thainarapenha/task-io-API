import { z } from "zod"

export const updateTaskSchema = z.object({
  room: z.enum(["living_room", "kitchen", "bedroom", "bathroom"]),
  description: z.string().trim().min(1),
  recurrenceIntervalWeeks: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).nullable(),
})
