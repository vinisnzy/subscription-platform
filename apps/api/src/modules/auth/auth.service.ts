import { ConflictException, Injectable } from "@nestjs/common";

import { AuthRepository } from "./auth.repository";
import { RegisterDto } from "./dtos/register.dto";
import { HashService } from "./hash.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly hashService: HashService,
  ) {}

  async register(data: RegisterDto) {
    const email = data.email.trim().toLowerCase();
    if (await this.repository.existsByEmail(email)) {
      throw new ConflictException("E-mail already registered"); // TODO: Change to custom exception
    }
    const passwordHash = await this.hashService.hash(data.password);
    await this.repository.create({ name: data.name, email, passwordHash });
  }
}
