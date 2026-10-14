import { z } from "zod";

export const createApartmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Apartment name is required.")
    .max(100, "Apartment name must have at most 100 characters."),
});