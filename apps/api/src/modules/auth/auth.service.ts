import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { type LoginResponse } from "@subscription-platform/schemas";

import { RefreshToken } from "../../generated/prisma/client";
import { TransactionManager } from "../../infra/database/transaction-manager";
import { LoginDto } from "./dtos/login.dto";
import { RegisterDto } from "./dtos/register.dto";
import { HashService } from "./hash.service";
import { RefreshTokenService } from "./refresh-token/refresh-token.service";
import { TokenService } from "./token.service";
import { UserService } from "./user/user.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly transaction: TransactionManager,
    private readonly userService: UserService,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
    private readonly refreshTokenService: RefreshTokenService,
  ) {}

  async register(data: RegisterDto) {
    const email = data.email.trim().toLowerCase();
    if (await this.userService.existsByEmail(email)) {
      throw new ConflictException("E-mail already registered"); // TODO: Change to custom exception
    }
    const passwordHash = await this.hashService.hash(data.password);
    await this.userService.create({ name: data.name, email, passwordHash });
  }

  async login(data: LoginDto, ip: string): Promise<LoginResponse> {
    const email = data.email.trim().toLowerCase();
    const user = await this.userService.findByEmail(email);
    if (user == null) {
      // Prevent timing attacks by running password verification even when user doesn't exist
      const DUMMY_HASH =
        "$argon2id$v=19$m=65536,t=3,p=4$sWSD6YNTnIoMU34KUH4lUQ$nxHWX6B52tLN2ivp9HhlL52ZCTtlrse/LkjV2+w9vnk";
      // This ensures the response time is similar whether or not the email exists
      await this.hashService.verify(DUMMY_HASH, data.password);
      throw new UnauthorizedException("Bad credentials");
    }
    if (!(await this.hashService.verify(user.passwordHash, data.password))) {
      throw new UnauthorizedException("Bad credentials");
    }
    return {
      accessToken: await this.tokenService.issue({ userId: user.id, role: user.role }),
      refreshToken: await this.refreshTokenService.createAndIssue({
        userId: user.id,
        ip,
      }),
    };
  }

  async refresh(refreshToken: string, ip: string): Promise<LoginResponse> {
    const oldRefreshToken = await this.refreshTokenService.findByToken(refreshToken);
    const { id: userId, role } = await this.userService.findById(oldRefreshToken.userId);
    if (oldRefreshToken.revokedAt !== null) {
      // Reuse detection, detects a stolen token
      await this.refreshTokenService.revokeAllByFamilyId(oldRefreshToken.familyId);
      throw new UnauthorizedException();
    }
    const token = await this.rotate(oldRefreshToken, ip);
    return {
      accessToken: await this.tokenService.issue({ userId, role }),
      refreshToken: token,
    };
  }

  private async rotate(oldRefreshToken: RefreshToken, ip: string): Promise<string> {
    return await this.transaction.run(async (tx) => {
      const { refreshToken: newRefreshToken, token } = await this.refreshTokenService.create(
        {
          userId: oldRefreshToken.userId,
          ip,
          familyId: oldRefreshToken.familyId,
        },
        tx,
      );
      const success = await this.refreshTokenService.revokeTokenByid(oldRefreshToken.id, newRefreshToken.id, tx);
      if (!success) throw new UnauthorizedException();
      return token;
    });
  }

  async logout(token: string) {
    const refreshToken = await this.refreshTokenService.findByToken(token);
    await this.refreshTokenService.revokeAllByFamilyId(refreshToken.familyId);
  }

  async logoutAll(token: string) {
    const refreshToken = await this.refreshTokenService.findByToken(token);
    await this.refreshTokenService.revokeAllByUserId(refreshToken.userId);
  }
}
