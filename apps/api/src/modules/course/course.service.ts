import { Injectable } from "@nestjs/common";
import {
  CourseResponse,
  CourseWithoutLessonsResponse,
  LessonInCourseResponse,
  PaginatedResponse,
  PaginationQuery,
} from "@subscription-platform/schemas";

import { NotFoundError } from "@/common/errors/not-found.error";

import { AccessPolicyService } from "../subscription/access-policy.service";
import { SubscriptionService } from "../subscription/subscription.service";
import { CourseRepository } from "./course.repository";

@Injectable()
export class CourseService {
  constructor(
    private repository: CourseRepository,
    private subscriptionService: SubscriptionService,
    private accessPolicyService: AccessPolicyService,
  ) {}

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

  async findBySlug(slug: string, userId?: string): Promise<CourseResponse> {
    const course = await this.repository.findBySlug(slug);
    if (!course) throw new NotFoundError("Course");

    const isPro = await this.userIsPro(userId);
    const lessons: LessonInCourseResponse[] = course.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      slug: lesson.slug,
      requiredPlan: lesson.requiredPlan,
      durationSeconds: lesson.durationSeconds,
      locked: lesson.requiredPlan === "PRO" && !isPro,
      order: lesson.order,
    }));

    return {
      id: course.id,
      slug: course.slug,
      title: course.title,
      description: course.description ?? undefined,
      coverUrl: course.coverUrl ?? undefined,
      order: course.order,
      lessons,
    };
  }

  private async userIsPro(userId?: string): Promise<boolean> {
    if (userId) {
      const subscriptions = await this.subscriptionService.getByUserId(userId);
      return subscriptions.some((s) => this.accessPolicyService.hasProAccess(s, new Date()));
    }
    return false;
  }
}
