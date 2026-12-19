import { Role } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireActor } from "@/lib/require-actor";
import { UserManagementError } from "../errors/user-management.errors";

export interface GetUsersParams {
  page: number;
  limit: number;
  search?: string;
  role?: Role;
  isActive?: boolean;
}

export async function getUsers(params: GetUsersParams) {
  await requireActor(Role.ADMIN);

  const search = params.search?.trim().slice(0, 100);

  const where: Prisma.UserWhereInput = {
    ...(params.role ? { role: params.role } : {}),
    ...(typeof params.isActive === "boolean"
      ? { isActive: params.isActive }
      : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const { data, total, page } = await prisma.$transaction(async (tx) => {
    const total = await tx.user.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / params.limit));
    const page = Math.min(Math.max(1, params.page), totalPages);

    const data = await tx.user.findMany({
      where,
      skip: (page - 1) * params.limit,
      take: params.limit,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return { data, total, page };
  });

  const totalPages = Math.max(1, Math.ceil(total / params.limit));

  return {
    data,
    pagination: {
      page,
      limit: params.limit,
      total,
      totalPages,
    },
  };
}

export async function suspendUserAccount(params: {
  id: string;
}): Promise<{ id: string; isActive: false }> {
  const { actorId } = await requireActor(Role.ADMIN);
  const { id } = params;

  if (id === actorId) {
    throw new UserManagementError(
      "CANNOT_SUSPEND_SELF",
      "No puedes suspender tu propia cuenta.",
    );
  }

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id },
      select: { id: true, role: true, isActive: true },
    });

    if (!user) {
      throw new UserManagementError("USER_NOT_FOUND", "Usuario no encontrado.");
    }

    if (!user.isActive) {
      throw new UserManagementError(
        "USER_ALREADY_SUSPENDED",
        "El usuario ya está suspendido.",
      );
    }

    if (user.role === Role.ADMIN) {
      const activeAdmins = await tx.user.count({
        where: { role: Role.ADMIN, isActive: true },
      });

      if (activeAdmins <= 1) {
        throw new UserManagementError(
          "CANNOT_SUSPEND_LAST_ADMIN",
          "No puedes suspender al último administrador activo.",
        );
      }
    }

    await tx.user.update({
      where: { id },
      data: { isActive: false },
    });
  });

  return { id, isActive: false };
}

export async function activateUserAccount(params: {
  id: string;
}): Promise<{ id: string; isActive: true }> {
  await requireActor(Role.ADMIN);

  const { id } = params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, isActive: true },
  });

  if (!user) {
    throw new UserManagementError("USER_NOT_FOUND", "Usuario no encontrado.");
  }

  if (user.isActive) {
    throw new UserManagementError(
      "USER_ALREADY_ACTIVE",
      "El usuario ya está activo.",
    );
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: true },
  });

  return { id, isActive: true };
}
