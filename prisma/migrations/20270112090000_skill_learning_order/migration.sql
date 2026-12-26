-- Stage 24: the learning order of skills in a topic ("learn that before this").
-- CreateTable
CREATE TABLE "curriculum"."diagnostic_skill_order" (
    "skillId" UUID NOT NULL,
    "firstSkillId" UUID NOT NULL,

    CONSTRAINT "diagnostic_skill_order_pkey" PRIMARY KEY ("skillId","firstSkillId")
);

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_order" ADD CONSTRAINT "diagnostic_skill_order_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "curriculum"."diagnostic_skill_order" ADD CONSTRAINT "diagnostic_skill_order_firstSkillId_fkey" FOREIGN KEY ("firstSkillId") REFERENCES "curriculum"."diagnostic_skills"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
