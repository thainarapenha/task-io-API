import { z } from "zod"

export const updateOccurrenceSchema = z.object({
  status: z.enum(["pending", "completed"]),
})
