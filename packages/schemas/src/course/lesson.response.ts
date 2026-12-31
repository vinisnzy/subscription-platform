import z from "zod";

export const lessonResponseSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  slug: z.string(),
  requiredPlan: z.enum(["FREE", "PRO"]),
  durationSeconds: z.number().int(),
  order: z.number().int(),
  contentMd: z.string().optional(),
  videoUrl: z.string().optional(),
});

export type LessonResponse = z.infer<typeof lessonResponseSchema>;
