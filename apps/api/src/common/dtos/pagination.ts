import { paginationQuerySchema } from "@subscription-platform/schemas";
import { createZodDto } from "nestjs-zod";

export class PaginationQueryDto extends createZodDto(paginationQuerySchema) {}
