import { addMonths } from "date-fns";

import { PrismaClient, SubscriptionStatus } from "@/generated/prisma/client";

import { requireEnvVar } from "../seed";

export async function seedSubscriptions(prisma: PrismaClient) {
  const admin = await prisma.user.findUniqueOrThrow({
    where: { email: requireEnvVar("ADMIN_EMAIL").trim().toLowerCase() },
  });
  const plan = await prisma.plan.findUniqueOrThrow({ where: { code: "PRO_MONTHLY" } });

  const data = {
    userId: admin.id,
    planId: plan.id,
    stripeSubscriptionId: "sub_seed_admin",
    status: SubscriptionStatus.ACTIVE,
    currentPeriodEnd: addMonths(new Date(), 1),
  };

  await prisma.subscription.upsert({
    where: { stripeSubscriptionId: data.stripeSubscriptionId },
    create: data,
    update: data,
  });
}
