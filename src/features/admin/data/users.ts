import { Role } from "@/generated/prisma/enums";
import type {
  RoleFilter,
  StatusFilter,
  User,
  UserRole,
  UserStatus,
} from "@/features/admin/types/user";
import type { UserResponse } from "@/features/admin/validations/user.schema";

export const PAGE_SIZE = 15;

export const STATUS_LABELS: Record<UserStatus, string> = {
  active: "Activo",
  suspended: "Suspendido",
};

export const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "Todos los roles" },
  { value: "Administrador", label: "Administrador" },
  { value: "Mentor", label: "Mentor" },
  { value: "Estudiante", label: "Estudiante" },
];

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  { value: "active", label: "Activos" },
  { value: "suspended", label: "Suspendidos" },
];

type ApiRole = Role;

export const ROLE_TO_API: Record<Exclude<RoleFilter, "all">, ApiRole> = {
  Administrador: Role.ADMIN,
  Mentor: Role.TEACHER,
  Estudiante: Role.STUDENT,
};

export const ROLE_LABELS: Record<ApiRole, UserRole> = {
  ADMIN: "Administrador",
  TEACHER: "Mentor",
  STUDENT: "Estudiante",
};

export function toUser(row: UserResponse): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: ROLE_LABELS[row.role],
    status: row.isActive ? "active" : "suspended",
  };
}
