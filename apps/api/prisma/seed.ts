import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

import { seedCourses } from "./seed/courses";
import { seedPlans } from "./seed/plans";
import { seedSubscriptions } from "./seed/subscriptions";
import { seedUsers } from "./seed/users";

export function requireEnvVar(envVar: string): string {
  const value = process.env[envVar];
  if (!value) throw new Error(`Environment variable ${envVar} is not defined`);
  return value;
}

const prisma: PrismaClient = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

async function seed() {
  await seedPlans(prisma);
  await seedUsers(prisma);
  await seedSubscriptions(prisma);
  await seedCourses(prisma);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
