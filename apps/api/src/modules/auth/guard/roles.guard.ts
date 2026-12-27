import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { type Request } from "express";

import { UserRole } from "@/generated/prisma/enums";
import { ROLES } from "@/modules/auth/decorator/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permittedRoles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!permittedRoles) return true;
    const user = context.switchToHttp().getRequest<Request>().user;
    if (!user || !permittedRoles.includes(user.role)) throw new ForbiddenException();
    return true;
  }
}
