"use client";

import { Bell, Menu } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { getInitials } from "@/lib/get-initials";
import type { Role } from "@/generated/prisma/enums";

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  TEACHER: "Mentor",
  STUDENT: "Estudiante",
};

type AdminHeaderProps = {
  user: {
    name?: string | null;
    role: Role;
  };
};

export function AdminHeader({ user }: AdminHeaderProps) {
  const { toggleSidebar } = useSidebar();

  return (
    <header className="flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Abrir o cerrar menú"
          onClick={toggleSidebar}
          className="border-2 border-gray-200"
        >
          <Menu className="size-5 text-gray-500" />
        </Button>
        <span className="text-lg font-bold text-primary">Mentora</span>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notificaciones"
          className="relative"
        >
          <Bell className="size-4" />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" />
        </Button>

        <div className="flex items-center gap-3 pl-2">
          <Avatar>
            <AvatarFallback>
              {getInitials(user.name ?? "Usuario")}
            </AvatarFallback>
          </Avatar>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-medium">{user.name ?? "Usuario"}</p>
            <p className="text-xs text-muted-foreground">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
