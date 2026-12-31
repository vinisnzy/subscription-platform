import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";

import { EnvModule } from "@/config/env/env.module";
import { EnvService } from "@/config/env/env.service";
import { DatabaseModule } from "@/infra/database/database.module";

import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { CookieService } from "./cookie.service";
import { JwtAuthGuard } from "./guard/jwt-auth.guard";
import { RolesGuard } from "./guard/roles.guard";
import { HashService } from "./hash.service";
import { RefreshTokenRepository } from "./refresh-token/refresh-token.repository";
import { RefreshTokenService } from "./refresh-token/refresh-token.service";
import { TokenService } from "./token.service";
import { UserRepository } from "./user/user.repository";
import { UserService } from "./user/user.service";

@Module({
  imports: [
    EnvModule,
    JwtModule.registerAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        secret: env.get("JWT_SECRET"),
        signOptions: { expiresIn: env.get("ACCESS_TOKEN_EXPIRES_IN_MINUTES") * 60 },
      }),
    }),
    DatabaseModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    HashService,
    TokenService,
    CookieService,
    UserService,
    RefreshTokenService,
    AuthService,
    RefreshTokenRepository,
    UserRepository,
  ],
  controllers: [AuthController],
  exports: [UserService],
})
export class AuthModule {}
