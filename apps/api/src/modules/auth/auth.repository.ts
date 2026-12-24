import { Injectable } from "@nestjs/common";

import { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infra/database/prisma.service";

type CreateUser = {
  name: string;
  email: string;
  passwordHash: string;
};

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUser, prisma: Prisma.TransactionClient = this.prisma) {
    await prisma.user.create({ data });
  }

  async existsByEmail(email: string, prisma: Prisma.TransactionClient = this.prisma): Promise<boolean> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user !== null;
  }
}
