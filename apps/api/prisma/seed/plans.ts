import { Prisma, PrismaClient } from "../../src/generated/prisma/client";
import { requireEnvVar } from "../seed";

const plans: Prisma.PlanCreateInput[] = [
  {
    code: "FREE",
    name: "Free",
    stripePriceId: null,
    priceCents: 0,
    currency: "brl",
    interval: "MONTH",
    trialDays: null,
    active: true,
  },
  {
    code: "PRO_MONTHLY",
    name: "Pro Mensal",
    stripePriceId: requireEnvVar("STRIPE_PRICE_PRO_MONTHLY"),
    priceCents: 2990,
    currency: "brl",
    interval: "MONTH",
    trialDays: 7,
    active: true,
  },
  {
    code: "PRO_YEARLY",
    name: "Pro Anual",
    stripePriceId: requireEnvVar("STRIPE_PRICE_PRO_YEARLY"),
    priceCents: 29900,
    currency: "brl",
    interval: "YEAR",
    trialDays: 7,
    active: true,
  },
];

export async function seedPlans(prisma: PrismaClient) {
  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      create: plan,
      update: plan,
    });
  }
}
