"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { PAGE_SIZE, ROLE_TO_API, toUser } from "@/features/admin/data/users";
import type { RoleFilter, StatusFilter } from "@/features/admin/types/user";
import type { User } from "@/features/admin/types/user";
import type { GetUserResponse } from "../validations/user.schema";

const DEFAULT_DEBOUNCE_MS = 350;

export interface UsersQuery {
  search: string;
  role: RoleFilter;
  status: StatusFilter;
  page: number;
  limit: number;
}

export interface UseUsersOptions {
  initialSearch?: string;
  initialRole?: RoleFilter;
  initialStatus?: StatusFilter;
  initialPage?: number;
  limit?: number;
  debounceMs?: number;
}

export interface UseUsersResult {
  users: User[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  query: UsersQuery;
  searchInput: string;
  isLoading: boolean;
  isInitialLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  setSearchInput: (value: string) => void;
  setRole: (role: RoleFilter) => void;
  setStatus: (status: StatusFilter) => void;
  setPage: (page: number) => void;
  clearFilters: () => void;
  retry: () => void;
  refresh: () => void;
}

function buildQueryString(query: UsersQuery): string {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });

  if (query.search) {
    params.set("search", query.search);
  }

  const { role } = query;
  if (role !== "all") {
    params.set("role", ROLE_TO_API[role]);
  }

  if (query.status !== "all") {
    params.set("isActive", query.status === "active" ? "true" : "false");
  }

  return params.toString();
}

async function fetchUsers(
  query: UsersQuery,
  signal: AbortSignal,
): Promise<GetUserResponse> {
  const response = await fetch(`/api/admin/users?${buildQueryString(query)}`, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `No se pudieron obtener los usuarios (${response.status}).`,
    );
  }

  return (await response.json()) as GetUserResponse;
}

export function useUsers(options: UseUsersOptions = {}): UseUsersResult {
  const {
    initialSearch = "",
    initialRole = "all",
    initialStatus = "all",
    initialPage = 1,
    limit = PAGE_SIZE,
    debounceMs = DEFAULT_DEBOUNCE_MS,
  } = options;

  const [query, setQuery] = useState<UsersQuery>(() => ({
    search: initialSearch.trim(),
    role: initialRole,
    status: initialStatus,
    page: Math.max(1, initialPage),
    limit,
  }));
  const [searchInput, setSearchInputState] = useState(initialSearch);
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryRef = useRef<UsersQuery>(query);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const loadUsers = useCallback(async (nextQuery: UsersQuery) => {
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    queryRef.current = nextQuery;
    setQuery(nextQuery);
    setIsLoading(true);
    setError(null);

    try {
      let effectiveQuery = nextQuery;
      let payload = await fetchUsers(effectiveQuery, controller.signal);

      const safeTotalPages = Math.max(1, payload.totalPages);
      const safePage = Math.min(Math.max(1, payload.page), safeTotalPages);

      if (payload.page !== safePage) {
        effectiveQuery = { ...effectiveQuery, page: safePage };
        payload = await fetchUsers(effectiveQuery, controller.signal);
      }

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (effectiveQuery !== nextQuery) {
        queryRef.current = effectiveQuery;
        setQuery(effectiveQuery);
      }

      setUsers(payload.data.map(toUser));
      setTotal(payload.total);
      setTotalPages(Math.max(1, payload.totalPages));
    } catch (cause: unknown) {
      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return;
      }

      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudieron cargar los usuarios.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadUsers(queryRef.current);

    return () => abortRef.current?.abort();
  }, [loadUsers]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const current = queryRef.current;
      const nextSearch = searchInput.trim();

      if (current.search === nextSearch) {
        return;
      }

      void loadUsers({ ...current, search: nextSearch, page: 1 });
    }, debounceMs);

    return () => clearTimeout(timeout);
  }, [searchInput, debounceMs, loadUsers]);

  const setSearchInput = useCallback((value: string) => {
    setSearchInputState(value);
  }, []);

  const setRole = useCallback(
    (role: RoleFilter) => {
      const current = queryRef.current;

      if (current.role === role) {
        return;
      }

      void loadUsers({ ...current, role, page: 1 });
    },
    [loadUsers],
  );

  const setStatus = useCallback(
    (status: StatusFilter) => {
      const current = queryRef.current;

      if (current.status === status) {
        return;
      }

      void loadUsers({ ...current, status, page: 1 });
    },
    [loadUsers],
  );

  const setPage = useCallback(
    (page: number) => {
      const current = queryRef.current;
      const nextPage = Math.min(
        Math.max(1, Math.trunc(page)),
        Math.max(1, totalPages),
      );

      if (current.page === nextPage) {
        return;
      }

      void loadUsers({ ...current, page: nextPage });
    },
    [loadUsers, totalPages],
  );

  const clearFilters = useCallback(() => {
    setSearchInputState("");

    const current = queryRef.current;

    if (
      current.search === "" &&
      current.role === "all" &&
      current.status === "all" &&
      current.page === 1
    ) {
      return;
    }

    void loadUsers({
      ...current,
      search: "",
      role: "all",
      status: "all",
      page: 1,
    });
  }, [loadUsers]);

  const retry = useCallback(() => {
    void loadUsers(queryRef.current);
  }, [loadUsers]);

  return {
    users,
    total,
    page: query.page,
    totalPages,
    limit: query.limit,
    query,
    searchInput,
    isLoading,
    isInitialLoading: isLoading && users.length === 0,
    error,
    hasActiveFilters:
      searchInput.trim().length > 0 ||
      query.role !== "all" ||
      query.status !== "all",
    setSearchInput,
    setRole,
    setStatus,
    setPage,
    clearFilters,
    retry,
    refresh: retry,
  };
}
