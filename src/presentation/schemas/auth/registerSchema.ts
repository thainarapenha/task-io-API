import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  email: z.string().trim().email("Invalid email.").max(255).transform(
    (email) => email.toLowerCase(),
  ),
  password: z.string().min(8, "Password must have at least 8 characters."),
});