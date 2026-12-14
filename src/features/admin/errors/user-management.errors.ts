export type UserManagementErrorCode =
  | "UNAUTHORIZED"
  | "INVALID_INPUT"
  | "USER_NOT_FOUND"
  | "USER_ALREADY_ACTIVE"
  | "USER_ALREADY_SUSPENDED"
  | "CANNOT_SUSPEND_SELF"
  | "CANNOT_SUSPEND_LAST_ADMIN";

const STATUS_BY_CODE: Record<UserManagementErrorCode, number> = {
  UNAUTHORIZED: 401,
  INVALID_INPUT: 400,
  USER_NOT_FOUND: 404,
  USER_ALREADY_ACTIVE: 409,
  USER_ALREADY_SUSPENDED: 409,
  CANNOT_SUSPEND_SELF: 409,
  CANNOT_SUSPEND_LAST_ADMIN: 409,
};

export class UserManagementError extends Error {
  readonly code: UserManagementErrorCode;
  readonly status: number;

  constructor(code: UserManagementErrorCode, message: string) {
    super(message);
    this.name = "UserManagementError";
    this.code = code;
    this.status = STATUS_BY_CODE[code];
  }
}
