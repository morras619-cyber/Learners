-- CreateTable
CREATE TABLE "curriculum"."subject_translations" (
    "id" UUID NOT NULL,
    "subjectId" UUID NOT NULL,
    "language" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePages" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subject_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."topic_translations" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "language" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePages" TEXT NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topic_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curriculum"."objective_translations" (
    "id" UUID NOT NULL,
    "objectiveId" UUID NOT NULL,
    "language" TEXT NOT NULL,
    "concept" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "transcriberNote" TEXT,
    "sourceDocumentId" UUID NOT NULL,
    "sourcePage" INTEGER NOT NULL,
    "status" "curriculum"."ContentStatus" NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objective_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "subject_translations_subjectId_language_key" ON "curriculum"."subject_translations"("subjectId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "topic_translations_topicId_language_key" ON "curriculum"."topic_translations"("topicId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "objective_translations_objectiveId_language_key" ON "curriculum"."objective_translations"("objectiveId", "language");

-- AddForeignKey
ALTER TABLE "curriculum"."subject_translations" ADD CONSTRAINT "subject_translations_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "curriculum"."subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."subject_translations" ADD CONSTRAINT "subject_translations_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topic_translations" ADD CONSTRAINT "topic_translations_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "curriculum"."topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."topic_translations" ADD CONSTRAINT "topic_translations_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objective_translations" ADD CONSTRAINT "objective_translations_objectiveId_fkey" FOREIGN KEY ("objectiveId") REFERENCES "curriculum"."objectives"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."objective_translations" ADD CONSTRAINT "objective_translations_sourceDocumentId_fkey" FOREIGN KEY ("sourceDocumentId") REFERENCES "curriculum"."source_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Only languages the app knows.
ALTER TABLE "curriculum"."subject_translations" ADD CONSTRAINT "subject_translations_language_check" CHECK ("language" IN ('af'));
ALTER TABLE "curriculum"."topic_translations" ADD CONSTRAINT "topic_translations_language_check" CHECK ("language" IN ('af'));
ALTER TABLE "curriculum"."objective_translations" ADD CONSTRAINT "objective_translations_language_check" CHECK ("language" IN ('af'));
