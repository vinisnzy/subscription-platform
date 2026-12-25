import { randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { RefreshTokenRepository } from "./refresh-token.repository";

type CreateAndIssueRefreshTokenInput = {
  userId: string;
  ip: string;
};

@Injectable()
export class RefreshTokenService {
  constructor(private readonly repository: RefreshTokenRepository) {}

  async createAndIssue(data: CreateAndIssueRefreshTokenInput): Promise<string> {
    const token = this.generateToken();
    await this.repository.create({ ...data, token });
    return token;
  }

  generateToken(): string {
    return randomBytes(32).toString("base64url");
  }
}
