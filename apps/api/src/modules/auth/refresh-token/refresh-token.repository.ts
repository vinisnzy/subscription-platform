import { createHash, randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";
import { addDays } from "date-fns";

import { EnvService } from "../../../config/env/env.service";
import { Prisma } from "../../../generated/prisma/client";
import { PrismaService } from "../../../infra/database/prisma.service";

type CreateRefreshTokenInput = {
  userId: string;
  token: string;
  ip: string;
};

@Injectable()
export class RefreshTokenRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly env: EnvService,
  ) {}

  async create(data: CreateRefreshTokenInput, prisma: Prisma.TransactionClient = this.prisma) {
    await prisma.refreshToken.create({
      data: {
        userId: data.userId,
        ip: data.ip,
        tokenHash: createHash("sha256").update(data.token).digest("hex"),
        familyId: randomUUID(),
        expiresAt: this.getExpiresAt(),
      },
    });
  }

  getExpiresAt() {
    return addDays(new Date(), this.env.get("REFRESH_TOKEN_EXPIRES_IN_DAYS"));
  }
}
