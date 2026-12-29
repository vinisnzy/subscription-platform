import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";

import { UnauthorizedError } from "@/common/errors/unauthorized.error";

export const CurrentUserId = createParamDecorator((_: unknown, context: ExecutionContext): string => {
  const user = context.switchToHttp().getRequest<Request>().user;
  if (!user) throw new UnauthorizedError();
  return user.id;
});
