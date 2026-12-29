import { DomainError, ErrorKind } from "./domain.error";

export class UnauthorizedError extends DomainError {
  code: string = "UNAUTHORIZED";
  kind: ErrorKind = "unauthorized";
  constructor(message: string = "Bad credentials") {
    super(message);
  }
}
