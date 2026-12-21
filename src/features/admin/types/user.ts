import type { UserManagementErrorCode } from "@/features/admin/errors/user-management.errors";
import type { AuthorizationErrorCode } from "@/lib/authorization-errors";

export const USER_ROLES = ["Administrador", "Mentor", "Estudiante"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "suspended"] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

export type RoleFilter = UserRole | "all";

export type StatusFilter = UserStatus | "all";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export type AccountActionResult =
  | { ok: true; id: string; isActive: boolean }
  | {
      ok: false;
      code: UserManagementErrorCode | AuthorizationErrorCode;
      message: string;
    };
