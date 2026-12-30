import z from "zod";

export const courseWithoutLessonsSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  lessonsCount: z.number().int(),
  order: z.number().int(),
});

export type CourseWithoutLessonsResponse = z.infer<typeof courseWithoutLessonsSchema>;
