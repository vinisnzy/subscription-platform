import { Module } from "@nestjs/common";

import { DatabaseModule } from "@/infra/database/database.module";

import { AccessPolicyService } from "./access-policy.service";
import { SubscriptionRepository } from "./subscription.repository";
import { SubscriptionService } from "./subscription.service";

@Module({
  imports: [DatabaseModule],
  providers: [SubscriptionRepository, SubscriptionService, AccessPolicyService],
  exports: [SubscriptionService, AccessPolicyService],
})
export class SubscriptionModule {}
