import { Module } from "@nestjs/common";
import Stripe from "stripe";

import { EnvModule } from "@/config/env/env.module";
import { EnvService } from "@/config/env/env.service";

export const STRIPE_CLIENT = Symbol("STRIPE_CLIENT");

@Module({
  imports: [EnvModule],
  providers: [
    {
      provide: STRIPE_CLIENT,
      inject: [EnvService],
      useFactory: (env: EnvService) => new Stripe(env.get("STRIPE_SECRET_KEY"), { apiVersion: "2026-12-16.endive" }),
    },
  ],
})
export class StripeModule {}
