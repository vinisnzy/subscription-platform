import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  issue(userId: string): Promise<string> {
    return this.jwt.signAsync({ sub: userId });
  }

  validate(token: string): Promise<{ sub: string }> {
    return this.jwt.verifyAsync<{ sub: string }>(token);
  }
}
