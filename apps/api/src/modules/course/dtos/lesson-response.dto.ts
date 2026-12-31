import { lessonResponseSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class LessonResponseDto extends createZodDto(lessonResponseSchema) {}
