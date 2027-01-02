-- Founder decision, 22 December 2026: record the KIND of approval (founder or teacher) apart from
-- the content status. Additive only: one new table and two enums; no existing row or column is
-- changed, so nothing learners see changes until content is approved. Designed and rehearsed on
-- local databases only (fresh and as an upgrade of a seeded copy); not applied to any hosted
-- database.

-- CreateEnum
CREATE TYPE "curriculum"."ApprovalBasis" AS ENUM ('founder', 'teacher');

-- CreateEnum
CREATE TYPE "curriculum"."ApprovableContent" AS ENUM ('topic', 'objective', 'question', 'topic_translation', 'objective_translation', 'prior_knowledge', 'diagnostic_skill', 'diagnostic_item', 'misconception', 'skill_lesson');

-- CreateTable
CREATE TABLE "curriculum"."content_approvals" (
    "id" UUID NOT NULL,
    "contentType" "curriculum"."ApprovableContent" NOT NULL,
    "contentId" UUID NOT NULL,
    "basis" "curriculum"."ApprovalBasis" NOT NULL,
    "approvedById" UUID,
    "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decision" TEXT NOT NULL,

    CONSTRAINT "content_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "content_approvals_basis_contentType_idx" ON "curriculum"."content_approvals"("basis", "contentType");

-- CreateIndex
CREATE UNIQUE INDEX "content_approvals_contentType_contentId_basis_key" ON "curriculum"."content_approvals"("contentType", "contentId", "basis");

