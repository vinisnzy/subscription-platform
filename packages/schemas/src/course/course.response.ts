import z from "zod";

export const lessonInCourseResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  requiredPlan: z.enum(["FREE", "PRO"]),
  durationSeconds: z.number().int(),
  locked: z.boolean(),
  order: z.number().int(),
});

export const courseResponseSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  order: z.number().int(),
  lessons: z.array(lessonInCourseResponseSchema),
});

export type CourseResponse = z.infer<typeof courseResponseSchema>;
export type LessonInCourseResponse = z.infer<typeof lessonInCourseResponseSchema>;
