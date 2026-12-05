import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { EnvModule } from "./config/env/env.module";
import { envSchema } from "./config/env/env.schema";

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    EnvModule,
  ],
})
export class AppModule {}
