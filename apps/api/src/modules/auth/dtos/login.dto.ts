import { loginSchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class LoginDto extends createZodDto(loginSchema) {}
