"use server";

import { authenticateUser } from "../services/auth.service";
import { loginSchema } from "../validations/user.schema";

export type LoginActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
};

export const loginAction = async (
  _prev: LoginActionState | undefined,
  formData: FormData,
): Promise<LoginActionState> => {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Revisa los campos e inténtalo de nuevo.",
    };
  }

  const user = await authenticateUser(parsed.data);

  if (!user) {
    return {
      ok: false,
      message: "Correo o contraseña inválidos.",
    };
  }

  return {
    ok: true,
  };
};
