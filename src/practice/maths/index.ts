/**
 * Stage 23 maths templates for Grades 1-7, by strand. Which objective uses which template is
 * data: data/curriculum/grade{1..7}_maths_question_templates.json.
 */
import { ALGEBRA_TEMPLATES } from "./algebra";
import { FRACTION_TEMPLATES } from "./fractions";
import { NUMBER_TEMPLATES } from "./number";
import { PATTERN_TEMPLATES } from "./patterns";

export const MORE_TEMPLATES = {
  ...NUMBER_TEMPLATES,
  ...PATTERN_TEMPLATES,
  ...FRACTION_TEMPLATES,
  ...ALGEBRA_TEMPLATES,
} as const;
