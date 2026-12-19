-- Rename password column to match schema field "password"
ALTER TABLE "users" RENAME COLUMN "passwordHash" TO "password";
