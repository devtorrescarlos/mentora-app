import { prisma } from "@/lib/prisma";
import { LoginInput } from "../validations/user.schema";
import { verifyPassword } from "@/lib/password-hashing";

export const authenticateUser = async (credentials: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email: credentials.email,
    },
  });

  if (!user || !user.isActive) return null;

  const isPasswordValid = await verifyPassword(
    credentials.password,
    user.password,
  );

  if (!isPasswordValid) return null;

  return user;
};
