-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "app";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "curriculum";

-- CreateEnum
CREATE TYPE "curriculum"."ContentStatus" AS ENUM ('draft', 'in_review', 'approved', 'retired');

-- CreateEnum
CREATE TYPE "curriculum"."TopicKind" AS ENUM ('topic', 'assessment', 'revision');

-- CreateEnum
CREATE TYPE "curriculum"."QuestionType" AS ENUM ('multiple_choice', 'numeric');

-- CreateEnum
CREATE TYPE "curriculum"."QuestionSource" AS ENUM ('template', 'authored');

-- CreateEnum
CREATE TYPE "app"."UserRole" AS ENUM ('parent', 'admin');

-- CreateEnum
CREATE TYPE "app"."GuardianRelationship" AS ENUM ('primary', 'guardian');

-- CreateEnum
CREATE TYPE "app"."ConsentType" AS ENUM ('terms_of_service', 'privacy_notice', 'child_data_processing');

-- CreateEnum
CREATE TYPE "app"."MasteryLevel" AS ENUM ('not_started', 'getting_started', 'building_confidence', 'strong');

-- CreateEnum
CREATE TYPE "app"."XpReason" AS ENUM ('session_completed', 'weak_topic_improved');

-- CreateTable
CREATE TABLE "curriculum"."curriculum_versions" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "curriculum_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."source_documents" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "fileRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "source_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."subjects" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."grades" (
    "id" UUID NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "grades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."terms" (
    "id" UUID NOT NULL,
    "curriculumVersionId" UUID NOT NULL,
    "number" INTEGER NOT NULL,

    CONSTRAINT "terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."topics" (
    "id" UUID NOT NULL,
    "curriculumVersionId" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "gradeId" UUID NOT NULL,
    "termId" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "kind" "curriculum"."TopicKind" NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "weeks" TEXT NOT NULL,
    "hours" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePages" TEXT NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."topic_references" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "pages" TEXT NOT NULL,
    "placedInTerms" INTEGER[],

    CONSTRAINT "topic_references_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."objectives" (
    "id" UUID NOT NULL,
    "curriculumVersionId" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "concept" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "transcriberNote" TEXT,
    "sortOrder" INTEGER NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePage" INTEGER NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objectives_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."prior_knowledge" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePage" INTEGER NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',

    CONSTRAINT "prior_knowledge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."objective_prerequisites" (
    "objectiveId" UUID NOT NULL,
    "requiresObjectiveId" UUID NOT NULL,
    "addedById" UUID,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "objective_prerequisites_pkey" PRIMARY KEY ("objectiveId","requiresObjectiveId")
);

-- CreateTable
CREATE TABLE "curriculum"."curriculum_flags" (
    "id" UUID NOT NULL,
    "curriculumVersionId" UUID NOT NULL,
    "area" TEXT NOT NULL,
    "issue" TEXT NOT NULL,
    "whereToLook" TEXT NOT NULL,
    "decision" TEXT,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "curriculum_flags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."questions" (
    "id" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,
    "type" "curriculum"."QuestionType" NOT NULL,
    "source" "curriculum"."QuestionSource" NOT NULL,
    "templateKey" TEXT,
    "params" JSONB,
    "prompt" TEXT,
    "choices" JSONB,
    "answer" TEXT,
    "hint" TEXT,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "role" "app"."UserRole" NOT NULL DEFAULT 'parent',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."guardian_links" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "relationship" "app"."GuardianRelationship" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guardian_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."learner_profiles" (
    "id" UUID NOT NULL,
    "nickname" TEXT NOT NULL,
    "gradeNumber" INTEGER NOT NULL,
    "avatarKey" TEXT NOT NULL,
    "pinHash" TEXT NOT NULL,
    "pinFailedAttempts" INTEGER NOT NULL DEFAULT 0,
    "pinLockedUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learner_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."consent_records" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "learnerProfileId" UUID,
    "type" "app"."ConsentType" NOT NULL,
    "documentVersion" TEXT NOT NULL,
    "givenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMP(3),

    CONSTRAINT "consent_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."practice_sessions" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "questionCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "practice_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."attempts" (
    "id" UUID NOT NULL,
    "practiceSessionId" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,
    "questionId" UUID,
    "shown" JSONB NOT NULL,
    "answerGiven" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "timeTakenMs" INTEGER,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."mastery" (
    "learnerProfileId" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,
    "attemptsCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "sessionsCount" INTEGER NOT NULL DEFAULT 0,
    "level" "app"."MasteryLevel" NOT NULL DEFAULT 'not_started',
    "needsPractice" BOOLEAN NOT NULL DEFAULT false,
    "lastPractisedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mastery_pkey" PRIMARY KEY ("learnerProfileId","objectiveId")
);

-- CreateTable
CREATE TABLE "app"."xp_ledger" (
    "id" UUID NOT NULL,
    "learnerProfileId" UUID NOT NULL,
    "practiceSessionId" UUID,
    "amount" INTEGER NOT NULL,
    "reason" "app"."XpReason" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xp_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."audit_log" (
    "id" UUID NOT NULL,
    "actorUserId" UUID,
    "actorType" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetType" TEXT,
    "targetId" UUID,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "curriculum_versions_name_key" ON "curriculum"."curriculum_versions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "source_documents_title_versionLabel_key" ON "curriculum"."source_documents"("title", "versionLabel");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_code_key" ON "curriculum"."subjects"("code");

-- CreateIndex
CREATE UNIQUE INDEX "grades_number_key" ON "curriculum"."grades"("number");

-- CreateIndex
CREATE UNIQUE INDEX "terms_curriculumVersionId_number_key" ON "curriculum"."terms"("curriculumVersionId", "number");

-- CreateIndex
CREATE INDEX "topics_curriculumVersionId_gradeId_subjectId_termId_sortOrd_idx" ON "curriculum"."topics"("curriculumVersionId", "gradeId", "subjectId", "termId", "sortOrder");

-- CreateIndex
CREATE INDEX "topics_status_idx" ON "curriculum"."topics"("status");

-- CreateIndex
CREATE UNIQUE INDEX "topics_curriculumVersionId_code_key" ON "curriculum"."topics"("curriculumVersionId", "code");

-- CreateIndex
CREATE INDEX "topic_references_topicId_idx" ON "curriculum"."topic_references"("topicId");

-- CreateIndex
CREATE INDEX "objectives_topicId_sortOrder_idx" ON "curriculum"."objectives"("topicId", "sortOrder");

-- CreateIndex
CREATE INDEX "objectives_status_idx" ON "curriculum"."objectives"("status");

-- CreateIndex
CREATE UNIQUE INDEX "objectives_curriculumVersionId_code_key" ON "curriculum"."objectives"("curriculumVersionId", "code");

-- CreateIndex
CREATE INDEX "prior_knowledge_topicId_sortOrder_idx" ON "curriculum"."prior_knowledge"("topicId", "sortOrder");

-- CreateIndex
CREATE INDEX "questions_objectiveId_status_idx" ON "curriculum"."questions"("objectiveId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "app"."users"("email");

-- CreateIndex
CREATE INDEX "guardian_links_learnerProfileId_idx" ON "app"."guardian_links"("learnerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "guardian_links_userId_learnerProfileId_key" ON "app"."guardian_links"("userId", "learnerProfileId");

-- CreateIndex
CREATE INDEX "consent_records_userId_idx" ON "app"."consent_records"("userId");

-- CreateIndex
CREATE INDEX "consent_records_learnerProfileId_idx" ON "app"."consent_records"("learnerProfileId");

-- CreateIndex
CREATE INDEX "practice_sessions_learnerProfileId_startedAt_idx" ON "app"."practice_sessions"("learnerProfileId", "startedAt");

-- CreateIndex
CREATE INDEX "attempts_learnerProfileId_answeredAt_idx" ON "app"."attempts"("learnerProfileId", "answeredAt");

-- CreateIndex
CREATE INDEX "attempts_practiceSessionId_idx" ON "app"."attempts"("practiceSessionId");

-- CreateIndex
CREATE INDEX "attempts_learnerProfileId_objectiveId_idx" ON "app"."attempts"("learnerProfileId", "objectiveId");

-- CreateIndex
CREATE INDEX "xp_ledger_learnerProfileId_createdAt_idx" ON "app"."xp_ledger"("learnerProfileId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_log_actorUserId_createdAt_idx" ON "app"."audit_log"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_log_targetType_targetId_idx" ON "app"."audit_log"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "audit_log_action_createdAt_idx" ON "app"."audit_log"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "curriculum"."terms" ADD CONSTRAINT "terms_curriculumVersionId_fkey" FOREIGN KEY ("curriculumVersionId") REFERENCES "curriculum"."curriculum_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_curriculumVersionId_fkey" FOREIGN KEY ("curriculumVersionId") REFERENCES "curriculum"."curriculum_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "curriculum"."subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_gradeId_fkey" FOREIGN KEY ("gradeId") REFERENCES "curriculum"."grades"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_termId_fkey" FOREIGN KEY ("termId") REFERENCES "curriculum"."terms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topics" ADD CONSTRAINT "topics_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "app"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topic_references" ADD CONSTRAINT "topic_references_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topic_references" ADD CONSTRAINT "topic_references_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objectives" ADD CONSTRAINT "objectives_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objectives" ADD CONSTRAINT "objectives_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objectives" ADD CONSTRAINT "objectives_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "app"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."prior_knowledge" ADD CONSTRAINT "prior_knowledge_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."prior_knowledge" ADD CONSTRAINT "prior_knowledge_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objective_prerequisites" ADD CONSTRAINT "objective_prerequisites_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objective_prerequisites" ADD CONSTRAINT "objective_prerequisites_requiresObjectiveId_fkey" FOREIGN KEY ("requiresObjectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objective_prerequisites" ADD CONSTRAINT "objective_prerequisites_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "app"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."curriculum_flags" ADD CONSTRAINT "curriculum_flags_curriculumVersionId_fkey" FOREIGN KEY ("curriculumVersionId") REFERENCES "curriculum"."curriculum_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."questions" ADD CONSTRAINT "questions_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."questions" ADD CONSTRAINT "questions_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "app"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."guardian_links" ADD CONSTRAINT "guardian_links_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."guardian_links" ADD CONSTRAINT "guardian_links_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."consent_records" ADD CONSTRAINT "consent_records_userId_fkey" FOREIGN KEY ("userId") REFERENCES "app"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."consent_records" ADD CONSTRAINT "consent_records_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_sessions" ADD CONSTRAINT "practice_sessions_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."practice_sessions" ADD CONSTRAINT "practice_sessions_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_practiceSessionId_fkey" FOREIGN KEY ("practiceSessionId") REFERENCES "app"."practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "curriculum"."questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."mastery" ADD CONSTRAINT "mastery_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."mastery" ADD CONSTRAINT "mastery_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_practiceSessionId_fkey" FOREIGN KEY ("practiceSessionId") REFERENCES "app"."practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ═══════════════════════════════════════════════════════════════════════════
-- Rules Prisma cannot express. Each one is covered by tests in src/db/*.test.ts
-- ═══════════════════════════════════════════════════════════════════════════

-- Curriculum
ALTER TABLE "curriculum"."grades" ADD CONSTRAINT "grades_number_1_to_7" CHECK ("number" BETWEEN 1 AND 7);
ALTER TABLE "curriculum"."terms" ADD CONSTRAINT "terms_number_1_to_4" CHECK ("number" BETWEEN 1 AND 4);
ALTER TABLE "curriculum"."objectives" ADD CONSTRAINT "objectives_page_positive" CHECK ("sourcePage" > 0);
ALTER TABLE "curriculum"."objectives" ADD CONSTRAINT "objectives_text_not_blank" CHECK (btrim("text") <> '');
ALTER TABLE "curriculum"."prior_knowledge" ADD CONSTRAINT "prior_knowledge_page_positive" CHECK ("sourcePage" > 0);
ALTER TABLE "curriculum"."objective_prerequisites" ADD CONSTRAINT "objective_prerequisites_not_self" CHECK ("objectiveId" <> "requiresObjectiveId");
ALTER TABLE "curriculum"."questions" ADD CONSTRAINT "questions_template_or_authored" CHECK (
  ("source" = 'template' AND "templateKey" IS NOT NULL)
  OR ("source" = 'authored' AND "prompt" IS NOT NULL AND "answer" IS NOT NULL)
);
-- Only one curriculum version can be the active one.
CREATE UNIQUE INDEX "curriculum_versions_one_active" ON "curriculum"."curriculum_versions" ("isActive") WHERE "isActive";

-- Accounts and learner data
ALTER TABLE "app"."users" ADD CONSTRAINT "users_email_lowercase" CHECK ("email" = lower("email"));
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_grade_1_to_7" CHECK ("gradeNumber" BETWEEN 1 AND 7);
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_nickname_length" CHECK (char_length(btrim("nickname")) BETWEEN 1 AND 30);
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_pin_attempts_nonneg" CHECK ("pinFailedAttempts" >= 0);
ALTER TABLE "app"."practice_sessions" ADD CONSTRAINT "practice_sessions_counts_valid" CHECK ("questionCount" >= 0 AND "correctCount" >= 0 AND "correctCount" <= "questionCount");
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_answer_short" CHECK (char_length("answerGiven") <= 50);
ALTER TABLE "app"."attempts" ADD CONSTRAINT "attempts_time_nonneg" CHECK ("timeTakenMs" IS NULL OR "timeTakenMs" >= 0);
ALTER TABLE "app"."mastery" ADD CONSTRAINT "mastery_counts_valid" CHECK ("attemptsCount" >= 0 AND "sessionsCount" >= 0 AND "correctCount" >= 0 AND "correctCount" <= "attemptsCount");
ALTER TABLE "app"."xp_ledger" ADD CONSTRAINT "xp_ledger_amount_positive" CHECK ("amount" > 0);

-- Append-only tables
CREATE FUNCTION "app"."reject_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% on %.% is not allowed: this table is append-only', TG_OP, TG_TABLE_SCHEMA, TG_TABLE_NAME;
END;
$$;

-- XP rows can never be edited. They are only removed when a child's whole profile is deleted.
CREATE TRIGGER "xp_ledger_no_update" BEFORE UPDATE ON "app"."xp_ledger"
  FOR EACH ROW EXECUTE FUNCTION "app"."reject_change"();

-- Audit rows can never be edited or deleted.
CREATE TRIGGER "audit_log_no_update_or_delete" BEFORE UPDATE OR DELETE ON "app"."audit_log"
  FOR EACH ROW EXECUTE FUNCTION "app"."reject_change"();
