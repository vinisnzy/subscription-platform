import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

type IssueTokenInput = {
  userId: string;
  role: string;
};

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  issue(data: IssueTokenInput): Promise<string> {
    return this.jwt.signAsync({ sub: data.userId, role: data.role });
  }

  validate(token: string): Promise<{ sub: string }> {
    return this.jwt.verifyAsync<{ sub: string }>(token);
  }
}
