import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { type Request } from "express";

import { UnauthorizedError } from "@/common/errors/unauthorized.error";
import { PUBLIC } from "@/modules/auth/decorator/public.decorator";
import { TokenService } from "@/modules/auth/token.service";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const cookies = req.cookies as Record<string, string | undefined>;
    const accessToken = cookies.accessToken;
    if (accessToken) {
      try {
        const claims = await this.tokenService.validate(accessToken);
        req.user = { id: claims.sub, role: claims.role };
        return true;
      } catch {
        if (!this.isPublic(context)) throw new UnauthorizedError();
      }
    }
    if (this.isPublic(context)) return true;
    throw new UnauthorizedError();
  }

  private isPublic(context: ExecutionContext): boolean {
    return this.reflector.getAllAndOverride<boolean>(PUBLIC, [context.getHandler(), context.getClass()]);
  }
}
