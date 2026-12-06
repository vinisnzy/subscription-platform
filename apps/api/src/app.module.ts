import { randomUUID } from "node:crypto";

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";

import { EnvModule } from "./config/env/env.module";
import { envSchema } from "./config/env/env.schema";
import { EnvService } from "./config/env/env.service";
import { DatabaseModule } from "./infra/database/database.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    LoggerModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        pinoHttp: {
          level: env.get("NODE_ENV") === "production" ? "info" : "debug",
          genReqId: (_, res) => {
            const id = randomUUID();
            res.setHeader("x-request-id", id);
            return id;
          },
          quietReqLogger: true,
          redact: ["req.headers.authorization", "req.headers.cookie"],
          transport:
            env.get("NODE_ENV") === "production" ? undefined : { target: "pino-pretty", options: { singleLine: true } },
        },
      }),
    }),
    EnvModule,
    DatabaseModule,
  ],
})
export class AppModule {}
