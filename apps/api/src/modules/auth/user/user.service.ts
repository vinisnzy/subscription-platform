import { Injectable, NotFoundException } from "@nestjs/common";

import { User } from "@/generated/prisma/client";
import { type UserResponseDto } from "@/modules/auth/dtos/user-response.dto";

import { UserRepository } from "./user.repository";

export type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
};

@Injectable()
export class UserService {
  constructor(private readonly repository: UserRepository) {}

  create(data: CreateUserInput): Promise<User> {
    return this.repository.create(data);
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.repository.findById(id);
    if (user === null) throw new NotFoundException(`User not found with id: ${id}`);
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
}
