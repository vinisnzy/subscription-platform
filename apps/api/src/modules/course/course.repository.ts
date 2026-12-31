import { Injectable } from "@nestjs/common";
import { PaginationQuery } from "@subscription-platform/schemas";

import { Lesson, Prisma } from "@/generated/prisma/client";
import { PrismaService } from "@/infra/database/prisma.service";

@Injectable()
export class CourseRepository {
  constructor(private prisma: PrismaService) {}

  async findAll({ page, limit }: PaginationQuery, prisma: Prisma.TransactionClient = this.prisma) {
    return await prisma.$transaction([
      prisma.course.findMany({
        where: { published: true },
        include: { _count: { select: { lessons: true } } },
        orderBy: { order: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.course.count({ where: { published: true } }),
    ]);
  }

  async findBySlug(slug: string, prisma: Prisma.TransactionClient = this.prisma) {
    return await prisma.course.findUnique({
      where: { slug, published: true },
      include: { lessons: { orderBy: { order: "asc" } } },
    });
  }

  async findLesson(
    courseSlug: string,
    lessonSlug: string,
    prisma: Prisma.TransactionClient = this.prisma,
  ): Promise<Lesson | null> {
    return await prisma.lesson.findFirst({
      where: { slug: lessonSlug, course: { slug: courseSlug, published: true } },
    });
  }
}
