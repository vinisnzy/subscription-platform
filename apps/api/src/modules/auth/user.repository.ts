import { Injectable } from "@nestjs/common";

import { Prisma, User } from "../../generated/prisma/client";
import { PrismaService } from "../../infra/database/prisma.service";

type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
};

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserInput, prisma: Prisma.TransactionClient = this.prisma) {
    await prisma.user.create({ data });
  }

  async findByEmail(email: string, prisma: Prisma.TransactionClient = this.prisma): Promise<User | null> {
    return await prisma.user.findUnique({ where: { email } });
  }

  async existsByEmail(email: string, prisma: Prisma.TransactionClient = this.prisma): Promise<boolean> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user !== null;
  }
}
