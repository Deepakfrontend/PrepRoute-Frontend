import { z } from "zod";

export const createTestSchema = z.object({
  testName: z.string().min(1, "Test Name is required"),

  testType: z.string().min(1, "Test type is required"),

  subject: z.string().min(1, "Subject is required"),

  topics: z
    .array(z.string())
    .min(1, "Select at least one topic"),

  subTopics: z
    .array(z.string())
    .optional(),

  duration: z
    .number()
    .min(1, "Duration is required"),

  difficulty: z.enum([
    "easy",
    "medium",
    "difficult",
  ]),

  totalQuestions: z.number().min(1),

  totalMarks: z.number().min(1),

  correctMarks: z.number(),

  wrongMarks: z.number(),

  unattemptedMarks: z.number(),
});

export type CreateTestFormData =
  z.infer<typeof createTestSchema>;
