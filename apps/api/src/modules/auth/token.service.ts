import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

import { UserRole } from "../../generated/prisma/enums";

type IssueTokenInput = {
  userId: string;
  role: UserRole;
};

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  issue(data: IssueTokenInput): Promise<string> {
    return this.jwt.signAsync({ sub: data.userId, role: data.role });
  }

  validate(token: string): Promise<{ sub: string; role: UserRole }> {
    return this.jwt.verifyAsync<{ sub: string; role: UserRole }>(token);
  }
}
