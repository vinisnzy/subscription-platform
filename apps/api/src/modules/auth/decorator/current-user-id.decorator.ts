import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";

import { UnauthorizedError } from "@/common/errors/unauthorized.error";

export const CurrentUserId = createParamDecorator(
  (options: { optional?: boolean } | undefined, context: ExecutionContext): string | undefined => {
    const user = context.switchToHttp().getRequest<Request>().user;
    if (!user && !options?.optional) throw new UnauthorizedError();
    return user?.id;
  },
);
