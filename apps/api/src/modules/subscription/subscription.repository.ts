import { Injectable } from "@nestjs/common";

import { Prisma } from "@/generated/prisma/client";
import { PrismaService } from "@/infra/database/prisma.service";

@Injectable()
export class SubscriptionRepository {
  constructor(private prisma: PrismaService) {}

  async getByUserId(userId: string, prisma: Prisma.TransactionClient = this.prisma) {
    return await prisma.subscription.findMany({
      where: { userId },
      include: {
        plan: true,
      },
    });
  }
}
