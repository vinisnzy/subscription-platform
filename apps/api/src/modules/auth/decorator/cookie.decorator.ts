import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";

import { UnauthorizedError } from "@/common/errors/unauthorized.error";

export const Cookie = createParamDecorator((name: string, context: ExecutionContext) => {
  const value = context.switchToHttp().getRequest<Request>().cookies?.[name] as string;
  if (!value) throw new UnauthorizedError();
  return value;
});
