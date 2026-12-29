import { DomainError, ErrorKind } from "./domain.error";

export class EmailAlreadyRegisteredError extends DomainError {
  code: string = "EMAIL_ALREADY_REGISTERED";
  kind: ErrorKind = "conflict";

  constructor() {
    super("E-mail already registered");
  }
}
