import { userResponseSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class UserResponseDto extends createZodDto(userResponseSchema) {}
