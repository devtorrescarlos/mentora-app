import { z } from "zod";
import { Role } from "@/generated/prisma/enums";

export const getUsersSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  role: z.enum(Role).optional(),
  isActive: z.stringbool().optional(),
});

export const userResponseSchema = z.object({
  id: z.string().min(1), // Using z.string() while we test it with current seeds
  email: z.email(),
  name: z.string(),
  role: z.enum(Role),
  isActive: z.boolean(),
});

export const getUserResponseSchema = z.object({
  data: userResponseSchema.array(),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const accountActionSchema = z.object({
  // Using z.string() while we test it with current seeds
  id: z.string().trim().min(1).max(100),
});

export const loginSchema = z.object({
  email: z.email("Correo electrónico inválido").trim().toLowerCase(),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
export type GetUserResponse = z.infer<typeof getUserResponseSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
