import { Module } from "@nestjs/common";

import { DatabaseModule } from "@/infra/database/database.module";

import { SubscriptionModule } from "../subscription/subscription.module";
import { CourseController } from "./course.controller";
import { CourseRepository } from "./course.repository";
import { CourseService } from "./course.service";

@Module({
  imports: [DatabaseModule, SubscriptionModule],
  providers: [CourseService, CourseRepository],
  controllers: [CourseController],
})
export class CourseModule {}
