"use server";

import { revalidatePath } from "next/cache";
import { UserManagementError } from "@/features/admin/errors/user-management.errors";
import {
  activateUserAccount,
  getActionActorId,
} from "@/features/admin/services/user-management.service";
import type { AccountActionResult } from "@/features/admin/types/user";
import { accountActionSchema } from "@/features/admin/validations/user.schema";

export async function activateAccount(id: string): Promise<AccountActionResult> {
  const parsed = accountActionSchema.safeParse({ id });

  if (!parsed.success) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "El identificador del usuario no es válido.",
    };
  }

  try {
    // Autorización del lado del servidor: el actor nunca viene del cliente.
    await getActionActorId();
    const result = await activateUserAccount({ id: parsed.data.id });

    revalidatePath("/admin/users");

    return { ok: true, ...result };
  } catch (cause: unknown) {
    if (cause instanceof UserManagementError) {
      return { ok: false, code: cause.code, message: cause.message };
    }

    throw cause;
  }
}
