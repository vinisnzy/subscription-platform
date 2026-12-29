export type ErrorKind = "not_found" | "conflict" | "unauthorized" | "forbidden";

export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly kind: ErrorKind;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
