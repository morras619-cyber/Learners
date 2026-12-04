-- AlterTable
ALTER TABLE "app"."learner_profiles" ADD COLUMN     "artForms" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "app"."class_topics" (
    "learnerProfileId" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "class_topics_pkey" PRIMARY KEY ("learnerProfileId","subjectId")
);

-- CreateIndex
CREATE INDEX "class_topics_topicId_idx" ON "app"."class_topics"("topicId");

-- AddForeignKey
ALTER TABLE "app"."class_topics" ADD CONSTRAINT "class_topics_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "app"."learner_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."class_topics" ADD CONSTRAINT "class_topics_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "curriculum"."subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."class_topics" ADD CONSTRAINT "class_topics_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Grade 7 Creative Arts: none (not chosen yet) or exactly two of the four art forms, and only
-- for a Grade 7 child.
ALTER TABLE "app"."learner_profiles" ADD CONSTRAINT "learner_profiles_art_forms_check" CHECK (
  "artForms" IS NOT NULL
  AND "artForms" <@ ARRAY['CADANCE', 'CADRAMA', 'CAMUSIC', 'CAVISUAL']::TEXT[]
  AND cardinality("artForms") IN (0, 2)
  AND (cardinality("artForms") = 0 OR "gradeNumber" = 7)
  AND (cardinality("artForms") = 0 OR "artForms"[1] <> "artForms"[2])
);
