export type AuthorizationErrorCode = "UNAUTHORIZED" | "FORBIDDEN";

const STATUS_BY_CODE: Record<AuthorizationErrorCode, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
};

export class AuthorizationError extends Error {
  readonly code: AuthorizationErrorCode;
  readonly status: number;

  constructor(code: AuthorizationErrorCode, message: string) {
    super(message);
    this.name = "AuthorizationError";
    this.code = code;
    this.status = STATUS_BY_CODE[code];
  }
}
