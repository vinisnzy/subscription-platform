import { registerSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class RegisterDto extends createZodDto(registerSchema) {}
