import { z } from "zod";

export const joinApartmentSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(1, "Invite code is required.")
    .max(8, "Invite code must have at most 8 characters.")
    .transform((code) => code.toUpperCase()),
});