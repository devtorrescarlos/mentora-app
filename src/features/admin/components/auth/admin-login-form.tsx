"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction } from "../../actions/auth.action";
import type { LoginActionState } from "../../actions/auth.action";
import ErrorMessage from "@/components/shared/error-message";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [state, formAction, isPending] = useActionState<
    LoginActionState | undefined,
    FormData
  >(async (prevState, formData) => {
    setFormError(null);

    const result = await loginAction(prevState, formData);

    if (!result.ok) {
      return result;
    }

    setIsSigningIn(true);
    const signInResult = await signIn("credentials", {
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      password: String(formData.get("password") ?? ""),
      redirect: false,
      callbackUrl: "/admin/users",
    });

    if (!signInResult || signInResult.error) {
      setIsSigningIn(false);
      return {
        ok: false,
        message: "No se pudo iniciar sesión. Inténtalo de nuevo.",
      };
    }

    router.push(signInResult.url ?? "/admin/users");
    router.refresh();
    return result;
  }, undefined);

  const isSubmitting = isPending || isSigningIn;
  const errorMessage = formError ?? state?.message;

  return (
    <div className="w-full rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-6 space-y-2">
        <p className="text-sm font-medium text-primary">Panel de administración</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Iniciar sesión
        </h1>
        <p className="text-sm text-muted-foreground">
          Ingresa tus credenciales para acceder al panel.
        </p>
      </div>

      <form action={formAction} className="space-y-4" noValidate>
        {errorMessage && !state?.fieldErrors ? <ErrorMessage label={errorMessage} /> : null}

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Correo electrónico
          </label>
          <div className="relative flex gap-2 items-center">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mentora.com"
              className="h-10 pl-9"
              required
              disabled={isSubmitting}
            />
          </div>
          {state?.fieldErrors?.email ? (
            <ErrorMessage label={state.fieldErrors.email[0]} />
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="password"
              className="text-sm font-medium text-foreground"
            >
              Contraseña
            </label>
            <span className="text-xs text-muted-foreground">
              Uso exclusivo administrativo
            </span>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              className="h-10 pl-9"
              required
              disabled={isSubmitting}
            />
          </div>

          {state?.fieldErrors?.password ? (
            <ErrorMessage label={state.fieldErrors.password[0]} />
          ) : null}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando..." : "Ingresar al panel"}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
        Acceso restringido. Si necesitas ayuda, contacta al administrador del
        sistema.
      </p>
    </div>
  );
}
