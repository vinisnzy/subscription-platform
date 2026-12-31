import { courseResponseSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class CourseResponseDto extends createZodDto(courseResponseSchema) {}
