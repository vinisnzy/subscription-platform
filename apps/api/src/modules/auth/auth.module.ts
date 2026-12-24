import { Module } from "@nestjs/common";

import { DatabaseModule } from "../../infra/database/database.module";
import { AuthController } from "./auth.controller";
import { AuthRepository } from "./auth.repository";
import { AuthService } from "./auth.service";
import { HashService } from "./hash.service";

@Module({
  imports: [DatabaseModule],
  providers: [HashService, AuthService, AuthRepository],
  controllers: [AuthController],
})
export class AuthModule {}
