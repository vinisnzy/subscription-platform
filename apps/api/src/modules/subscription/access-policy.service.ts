import { Injectable } from "@nestjs/common";

import { Prisma, SubscriptionStatus } from "@/generated/prisma/client";

type SubscriptionWithPlan = Prisma.SubscriptionGetPayload<{ include: { plan: true } }>;

@Injectable()
export class AccessPolicyService {
  hasProAccess(subscription: SubscriptionWithPlan, now: Date): boolean {
    if (!subscription) return false;
    if (subscription.plan.code === "FREE") return false;
    if (
      subscription.graceUntil !== null &&
      subscription.status === SubscriptionStatus.PAST_DUE &&
      now < subscription.graceUntil
    ) {
      return true;
    }
    if (subscription.status === SubscriptionStatus.ACTIVE || subscription.status === SubscriptionStatus.TRIALING)
      return true;
    if (
      subscription.status === SubscriptionStatus.CANCELED &&
      subscription.cancelAtPeriodEnd &&
      now < subscription.currentPeriodEnd
    ) {
      return true;
    }
    return false;
  }
}
