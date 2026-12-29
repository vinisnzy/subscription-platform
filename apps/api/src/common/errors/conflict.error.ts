import { DomainError, ErrorKind } from "./domain.error";

export class ConflictError extends DomainError {
  code: string = "CONFLICT";
  kind: ErrorKind = "conflict";
  constructor(message: string) {
    super(message);
  }
}
