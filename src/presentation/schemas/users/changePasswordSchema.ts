import { z } from "zod"

import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  passwordByteLength,
} from "@/application/services/passwordPolicy"

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `New password must have at least ${MIN_PASSWORD_LENGTH} characters.`,
    )
    .refine(
      (password) => passwordByteLength(password) <= MAX_PASSWORD_BYTES,
      `New password must not exceed ${MAX_PASSWORD_BYTES} bytes in UTF-8.`,
    ),
})

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
