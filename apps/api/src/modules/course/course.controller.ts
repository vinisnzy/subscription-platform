import { Controller, Get, Param, Query } from "@nestjs/common";

import { PaginationQueryDto } from "@/common/dtos/pagination";

import { CurrentUserId } from "../auth/decorator/current-user-id.decorator";
import { Public } from "../auth/decorator/public.decorator";
import { CourseService } from "./course.service";
import { CourseResponseDto } from "./dtos/course.response.dto";
import { PaginatedCoursesWithoutLessonsResponseDto } from "./dtos/course-without-lessons-response.dto";
import { LessonResponseDto } from "./dtos/lesson-response.dto";

@Controller("/courses")
export class CourseController {
  constructor(private service: CourseService) {}

  @Public()
  @Get("")
  async findAll(@Query() query: PaginationQueryDto): Promise<PaginatedCoursesWithoutLessonsResponseDto> {
    return await this.service.findAll(query);
  }

  @Public()
  @Get("slug/:slug")
  async findBySlug(
    @Param("slug") slug: string,
    @CurrentUserId({ optional: true }) userId?: string,
  ): Promise<CourseResponseDto> {
    return await this.service.findBySlug(slug, userId);
  }

  @Public()
  @Get(":courseSlug/lessons/:lessonSlug")
  async findLesson(
    @Param("courseSlug") courseSlug: string,
    @Param("lessonSlug") lessonSlug: string,
    @CurrentUserId({ optional: true }) userId?: string,
  ): Promise<LessonResponseDto> {
    return await this.service.findLesson(courseSlug, lessonSlug, userId);
  }
}
