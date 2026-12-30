import { Injectable } from "@nestjs/common";
import { CourseWithoutLessonsResponse, PaginatedResponse, PaginationQuery } from "@subscription-platform/schemas";

import { CourseRepository } from "./course.repository";

@Injectable()
export class CourseService {
  constructor(private repository: CourseRepository) {}

  async findAll(query: PaginationQuery): Promise<PaginatedResponse<CourseWithoutLessonsResponse>> {
    const [courses, total] = await this.repository.findAll(query);
    return {
      data: courses.map((course) => ({
        id: course.id,
        slug: course.slug,
        title: course.title,
        description: course.description ?? undefined,
        coverUrl: course.coverUrl ?? undefined,
        lessonsCount: course._count.lessons,
        order: course.order,
      })),
      meta: {
        ...query,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }
}
