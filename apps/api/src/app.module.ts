import { randomUUID } from "node:crypto";

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD, APP_PIPE } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { ZodValidationPipe } from "nestjs-zod";

import { DomainExceptionsFilter } from "./common/errors/filters/domain-exceptions.filter";
import { RequiredPlanExceptionsFilter } from "./common/errors/filters/required-plan-exceptions.filter";
import { EnvModule } from "./config/env/env.module";
import { envSchema } from "./config/env/env.schema";
import { EnvService } from "./config/env/env.service";
import { DatabaseModule } from "./infra/database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CourseModule } from "./modules/course/course.module";
import { HealthModule } from "./modules/health/health.module";
import { SubscriptionModule } from "./modules/subscription/subscription.module";

@Module({
  imports: [
    HealthModule,
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }],
    }),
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
          redact: ["req.headers.authorization", "req.headers.cookie", "res.headers.set-cookie"],
          transport:
            env.get("NODE_ENV") === "production" ? undefined : { target: "pino-pretty", options: { singleLine: true } },
        },
      }),
    }),
    EnvModule,
    DatabaseModule,
    AuthModule,
    SubscriptionModule,
    CourseModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: DomainExceptionsFilter },
    { provide: APP_FILTER, useClass: RequiredPlanExceptionsFilter },
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
