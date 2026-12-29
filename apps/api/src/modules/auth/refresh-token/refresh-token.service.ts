import { createHash, randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { UnauthorizedError } from "@/common/errors/unauthorized.error";
import { Prisma, RefreshToken } from "@/generated/prisma/client";

import { RefreshTokenRepository } from "./refresh-token.repository";

type CreateRefreshTokenInput = {
  familyId?: string;
  userId: string;
  ip: string;
};

@Injectable()
export class RefreshTokenService {
  constructor(private readonly repository: RefreshTokenRepository) {}

  async createAndIssue(data: CreateRefreshTokenInput): Promise<string> {
    const { token } = await this.create(data);
    return token;
  }

  async create(
    data: CreateRefreshTokenInput,
    tx?: Prisma.TransactionClient,
  ): Promise<{ refreshToken: RefreshToken; token: string }> {
    const token = this.generateToken();
    const refreshToken = await this.repository.create({ ...data, tokenHash: this.hashToken(token) }, tx);
    return { refreshToken, token };
  }

  private generateToken(): string {
    return randomBytes(32).toString("base64url");
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  async findByToken(token: string): Promise<RefreshToken> {
    const tokenHash = this.hashToken(token);
    const refreshToken = await this.repository.findByTokenHash(tokenHash);
    if (refreshToken === null || refreshToken.expiresAt < new Date()) throw new UnauthorizedError();
    return refreshToken;
  }

  async revokeAllByFamilyId(familyId: string) {
    await this.repository.revokeAllByFamilyid(familyId);
  }

  async revokeAllByUserId(userId: string) {
    await this.repository.revokeAllByUserId(userId);
  }

  async revokeTokenByid(
    refreshTokenId: string,
    newRefreshTokenId: string | null = null,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    return await this.repository.revokeByid(refreshTokenId, newRefreshTokenId, tx);
  }
}
