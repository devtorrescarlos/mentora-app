import { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "./authorization-errors";
import { getCurrentUser } from "./dal";
import { prisma } from "./prisma";
export type Actor = {
  actorId: string;
  role: Role;
};

export const requireActor = async (
  allowedRoles: Role | readonly Role[],
): Promise<Actor> => {
  const session = await getCurrentUser();

  if (!session) {
    throw new AuthorizationError(
      "UNAUTHORIZED",
      "No hay una sesión activa.",
    );
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.id,
    },
    select: {
      id: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new AuthorizationError(
      "UNAUTHORIZED",
      "El usuario de la sesión no existe o está inactivo.",
    );
  }

  const isAllowed =
    allowedRoles === user.role ||
    (Array.isArray(allowedRoles) && allowedRoles.includes(user.role));

  if (!isAllowed) {
    throw new AuthorizationError(
      "FORBIDDEN",
      "El usuario no tiene un rol permitido para esta operación.",
    );
  }

  return {
    actorId: user.id,
    role: user.role,
  };
};
