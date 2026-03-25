import { z } from "zod";

export const addToWatchlistSchema = z.object({
  movieId: z.string(),
  status: z
    .enum(["PLANNED", "WATCHING", "COMPLETED", "DROPPED"], {
      message: "Status must be one of: PLANNED, WATCHING, COMPLETED, DROPPED",
    })
    .optional(),
  rating: z
    .number()
    .int("Rating must be an integer")
    .min(1, "Rating must be between 1 and 10")
    .max(10, "Rating must be between 1 and 10")
    .optional(),
  notes: z.string().optional(),
});

export type addToWatchlistType = z.infer<typeof addToWatchlistSchema>;
