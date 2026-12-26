-- CreateEnum
CREATE TYPE "app"."ActivityKind" AS ENUM ('round', 'quick', 'memory', 'mastery', 'puzzle');

-- AlterTable
ALTER TABLE "app"."practice_sessions" ADD COLUMN     "activity" "app"."ActivityKind" NOT NULL DEFAULT 'round';
