import { Injectable } from "@nestjs/common";
import { UserResponse } from "@subscription-platform/schemas";

import { NotFoundError } from "@/common/errors/not-found.error";
import { User } from "@/generated/prisma/client";

import { CreateUserInput, UserRepository } from "./user.repository";

@Injectable()
export class UserService {
  constructor(private readonly repository: UserRepository) {}

  create(data: CreateUserInput): Promise<User> {
    return this.repository.create(data);
  }

  async findById(id: string): Promise<UserResponse> {
    const user = await this.repository.findById(id);
    if (user === null) throw new NotFoundError("User");
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findByEmail(email);
  }

  existsByEmail(email: string): Promise<boolean> {
    return this.repository.existsByEmail(email);
  }

  existsById(id: string): Promise<boolean> {
    return this.repository.existsById(id);
  }
}
