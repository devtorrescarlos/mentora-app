"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UsersPagination } from "@/features/admin/components/users/users-pagination";
import { UsersTable } from "@/features/admin/components/users/users-table";
import { UsersToolbar } from "@/features/admin/components/users/users-toolbar";
import { useUsers } from "@/features/admin/hooks/use-users";

function UsersTableSkeleton() {
  return (
    <div className="space-y-2 rounded-xl border bg-card p-4">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full" />
      ))}
    </div>
  );
}

export function UsersView() {
  const {
    users,
    total,
    page,
    totalPages,
    limit,
    query,
    searchInput,
    isLoading,
    isInitialLoading,
    error,
    setSearchInput,
    setRole,
    setStatus,
    setPage,
    clearFilters,
    retry,
    refresh,
  } = useUsers();

  return (
    <TooltipProvider>
      <div className="space-y-4" aria-busy={isLoading}>
        <UsersToolbar
          search={searchInput}
          role={query.role}
          status={query.status}
          onSearchChange={setSearchInput}
          onRoleChange={setRole}
          onStatusChange={setStatus}
          onClearFilters={clearFilters}
        />

        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              Reintentar
            </Button>
          </div>
        )}

        {error && users.length === 0 ? null : isInitialLoading ? (
          <UsersTableSkeleton />
        ) : (
          <UsersTable
            users={users}
            onClearFilters={clearFilters}
            onStatusChanged={refresh}
          />
        )}

        <UsersPagination
          page={page}
          totalPages={totalPages}
          totalItems={total}
          pageSize={limit}
          onPageChange={setPage}
        />
      </div>
    </TooltipProvider>
  );
}
