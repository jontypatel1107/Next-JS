import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters.")
    .max(1000, "Review comment must be at most 1000 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
