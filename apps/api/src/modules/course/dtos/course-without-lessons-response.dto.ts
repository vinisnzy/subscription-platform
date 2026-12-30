import { courseWithoutLessonsSchema, paginatedSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class CourseWithoutLessonsResponseDto extends createZodDto(courseWithoutLessonsSchema) {}

export class PaginatedCoursesWithoutLessonsResponseDto extends createZodDto(
  paginatedSchema(courseWithoutLessonsSchema),
) {}
