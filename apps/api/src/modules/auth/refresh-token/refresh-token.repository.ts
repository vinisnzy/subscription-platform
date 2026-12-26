import { randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { addDays } from "date-fns";

import { EnvService } from "../../../config/env/env.service";
import { Prisma, RefreshToken } from "../../../generated/prisma/client";
import { PrismaService } from "../../../infra/database/prisma.service";

type CreateRefreshTokenInput = {
  familyId?: string;
  userId: string;
  tokenHash: string;
  ip: string;
};

@Injectable()
export class RefreshTokenRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly env: EnvService,
  ) {}

  async create(data: CreateRefreshTokenInput, prisma: Prisma.TransactionClient = this.prisma) {
    return await prisma.refreshToken.create({
      data: {
        userId: data.userId,
        ip: data.ip,
        tokenHash: data.tokenHash,
        familyId: data.familyId ?? randomUUID(),
        expiresAt: this.getExpiresAt(),
      },
    });
  }

  async findByTokenHash(
    tokenHash: string,
    prisma: Prisma.TransactionClient = this.prisma,
  ): Promise<RefreshToken | null> {
    return await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
  }

  async revokeAllByFamilyid(familyId: string, prisma: Prisma.TransactionClient = this.prisma) {
    await prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async revokeAllByUserId(userId: string, prisma: Prisma.TransactionClient = this.prisma) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async revokeByid(
    id: string,
    newRefreshTokenId: string | null,
    prisma: Prisma.TransactionClient = this.prisma,
  ): Promise<boolean> {
    const data =
      newRefreshTokenId !== null
        ? { revokedAt: new Date(), replacedById: newRefreshTokenId }
        : { revokedAt: new Date() };
    const { count } = await prisma.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data,
    });
    return count === 1;
  }

  getExpiresAt() {
    return addDays(new Date(), this.env.get("REFRESH_TOKEN_EXPIRES_IN_DAYS"));
  }
}
