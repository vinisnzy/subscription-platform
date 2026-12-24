import { Module } from "@nestjs/common";

import { EnvModule } from "../../config/env/env.module";
import { PrismaService } from "./prisma.service";
import { TransactionManager } from "./transaction-manager";

@Module({
  imports: [EnvModule],
  providers: [PrismaService, TransactionManager],
  exports: [PrismaService, TransactionManager],
})
export class DatabaseModule {}
