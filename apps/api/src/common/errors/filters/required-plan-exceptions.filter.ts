import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from "@nestjs/common";
import { type Response } from "express";

import { RequiredPlanError } from "../required-plan.error";

@Catch(RequiredPlanError)
export class RequiredPlanExceptionsFilter implements ExceptionFilter {
  catch(error: RequiredPlanError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const statusCode = HttpStatus.FORBIDDEN;

    res.status(statusCode).json({
      statusCode,
      error: error.code,
      message: error.message,
      requiredPlan: error.requiredPlan,
    });
  }
}
