import { getUsers } from "@/features/admin/services/user-management.service";
import { getUsersSchema } from "@/features/admin/validations/user.schema";
import { NextResponse, NextRequest } from "next/server";
import { AuthorizationError } from "@/lib/authorization-errors";

export async function GET(req: NextRequest) {
  try {
    const parse = getUsersSchema.safeParse({
      page: req.nextUrl.searchParams.get("page") ?? undefined,
      limit: req.nextUrl.searchParams.get("limit") ?? undefined,
      search: req.nextUrl.searchParams.get("search") ?? undefined,
      role: req.nextUrl.searchParams.get("role") ?? undefined,
      isActive: req.nextUrl.searchParams.get("isActive") ?? undefined,
    });

    if (!parse.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parse.error },
        { status: 400 },
      );
    }

    const { data, pagination } = await getUsers(parse.data);

    return NextResponse.json({
      data,
      total: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: pagination.totalPages,
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 },
    );
  }
}
