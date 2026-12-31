import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from "@nestjs/common";
import { type Response } from "express";

import { DomainError, ErrorKind } from "../domain.error";

export const STATUS_BY_KIND: Record<ErrorKind, HttpStatus> = {
  not_found: HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  unauthorized: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
};

@Catch(DomainError)
export class DomainExceptionsFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const statusCode = STATUS_BY_KIND[error.kind];

    res.status(statusCode).json({
      statusCode,
      error: error.code,
      message: error.message,
    });
  }
}
