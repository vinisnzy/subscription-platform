import { DomainError, ErrorKind } from "./domain.error";

export class NotFoundError extends DomainError {
  code: string = "NOT_FOUND";
  kind: ErrorKind = "not_found";
  constructor(resource: string) {
    super(`${resource.charAt(0).toUpperCase() + resource.slice(1)} not found`);
  }
}
