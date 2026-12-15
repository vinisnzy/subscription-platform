import * as argon2 from "argon2";

import { PrismaClient, UserRole } from "../../src/generated/prisma/client";
import { requireEnvVar } from "../seed";

export async function seedUsers(prisma: PrismaClient) {
  const users = [
    {
      name: "Admin",
      email: requireEnvVar("ADMIN_EMAIL").trim().toLowerCase(),
      password: requireEnvVar("ADMIN_PASSWORD"),
      role: UserRole.ADMIN,
    },
    {
      name: "Demo",
      email: requireEnvVar("DEMO_EMAIL").trim().toLowerCase(),
      password: requireEnvVar("DEMO_PASSWORD"),
      role: UserRole.USER,
    },
  ];

  for (const { password, ...user } of users) {
    const data = { ...user, passwordHash: await argon2.hash(password) };

    await prisma.user.upsert({
      where: { email: user.email },
      create: data,
      update: data,
    });
  }
}
