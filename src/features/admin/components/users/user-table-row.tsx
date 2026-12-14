import { TableCell, TableRow } from "@/components/ui/table";
import GlobalBadge from "@/components/shared/global-badge";
import { UserActions } from "@/features/admin/components/users/user-actions";
import { UserAvatar } from "@/features/admin/components/users/user-avatar";
import type { User } from "@/features/admin/types/user";

interface UserTableRowProps {
  user: User;
  onStatusChanged: () => void;
}

export function UserTableRow({ user, onStatusChanged }: UserTableRowProps) {
  return (
    <TableRow>
      <TableCell className="px-4 py-3">
        <div className="flex items-center gap-3">
          <UserAvatar name={user.name} />
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <GlobalBadge type={user.role} />
      </TableCell>
      <TableCell>
        <GlobalBadge type={user.status} />
      </TableCell>
      <TableCell className="px-4 text-right">
        <UserActions user={user} compact onStatusChanged={onStatusChanged} />
      </TableCell>
    </TableRow>
  );
}
