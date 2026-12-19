import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/features/admin/components/auth/admin-login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión | Mentora",
  description: "Acceso al panel de administración de Mentora.",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tracking-tight text-primary">
            Mentora
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestión académica con enfoque claro y seguro
          </p>
        </div>

        <AdminLoginForm />
      </div>
    </main>
  );
}
