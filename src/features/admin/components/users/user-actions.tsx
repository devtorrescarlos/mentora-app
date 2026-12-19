"use client";

import { useState, useTransition } from "react";
import { UserCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { activateAccount } from "@/features/admin/actions/activate-account.action";
import { suspendAccount } from "@/features/admin/actions/suspend-account.action";
import type { AccountActionResult, User } from "@/features/admin/types/user";

interface UserActionsProps {
  user: User;
  compact?: boolean;
  onStatusChanged?: () => void;
}

type AccountAction = (id: string) => Promise<AccountActionResult>;

export function UserActions({
  user,
  compact = false,
  onStatusChanged,
}: UserActionsProps) {
  const isActive = user.status === "active";
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAction = (action: AccountAction) => {
    setActionError(null);

    startTransition(async () => {
      const result = await action(user.id);

      if (result.ok) {
        onStatusChanged?.();
        return;
      }

      setActionError(result.message);
    });
  };

  return (
    <div
      className={cn("flex flex-col gap-1", compact ? "items-end" : "w-full")}
    >
      <div
        className={cn(
          "flex gap-2",
          compact ? "justify-end" : "w-full flex-col sm:flex-row",
        )}
      >
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size={compact ? "icon-sm" : "sm"}
                disabled={isActive || isPending}
                aria-label={`Activar cuenta de ${user.name}`}
                onClick={() => handleAction(activateAccount)}
                className={cn(
                  !isActive &&
                    "border-tertiary/30 text-tertiary hover:bg-tertiary/10 hover:text-tertiary",
                )}
              />
            }
          >
            <UserCheck />
            {!compact && <span>Activar</span>}
          </TooltipTrigger>
          <TooltipContent>
            {isActive ? "La cuenta ya está activa" : "Activar cuenta"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="destructive"
                size={compact ? "icon-sm" : "sm"}
                disabled={!isActive || isPending}
                aria-label={`Suspender cuenta de ${user.name}`}
                onClick={() => handleAction(suspendAccount)}
              />
            }
          >
            <UserX />
            {!compact && <span>Suspender</span>}
          </TooltipTrigger>
          <TooltipContent>
            {isActive ? "Suspender cuenta" : "La cuenta ya está suspendida"}
          </TooltipContent>
        </Tooltip>
      </div>

      {actionError && (
        <p role="alert" className="text-right text-xs text-destructive">
          {actionError}
        </p>
      )}
    </div>
  );
}
