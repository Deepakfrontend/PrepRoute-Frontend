import { z } from "zod";

export const publishSchema = z.object({
  publishType: z.enum([
    "now",
    "scheduled",
  ]),

  duration: z.enum([
    "always",
    "1week",
    "2weeks",
    "3weeks",
    "1month",
    "custom",
  ]),

  endDate: z.string(),

  endTime: z.string(),
});

export type PublishFormData =
  z.infer<typeof publishSchema>;