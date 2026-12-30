import { Controller, Get, Query } from "@nestjs/common";

import { PaginationQueryDto } from "@/common/dtos/pagination";

import { Public } from "../auth/decorator/public.decorator";
import { CourseService } from "./course.service";
import { PaginatedCoursesWithoutLessonsResponseDto } from "./dtos/course-without-lessons-response.dto";

@Controller("/courses")
export class CourseController {
  constructor(private service: CourseService) {}

  @Public()
  @Get("")
  async findAll(@Query() query: PaginationQueryDto): Promise<PaginatedCoursesWithoutLessonsResponseDto> {
    return await this.service.findAll(query);
  }
}
