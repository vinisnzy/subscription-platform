import { DomainError, ErrorKind } from "./domain.error";

export class ForbiddenError extends DomainError {
  code: string = "FORBIDDEN";
  kind: ErrorKind = "forbidden";
  constructor(message: string = "You do not have permission to perform this action") {
    super(message);
  }
}
