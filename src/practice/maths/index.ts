/**
 * Stage 23 maths templates for Grades 1-7, by strand. Which objective uses which template is
 * data: data/curriculum/grade{1..7}_maths_question_templates.json.
 */
import { ALGEBRA_TEMPLATES } from "./algebra";
import { DATA_TEMPLATES } from "./data";
import { EMS_TEMPLATES } from "./ems";
import { FOUNDATION_TEMPLATES } from "./foundation";
import { FRACTION_TEMPLATES } from "./fractions";
import { MEASUREMENT_TEMPLATES } from "./measurement";
import { NUMBER_TEMPLATES } from "./number";
import { PATTERN_TEMPLATES } from "./patterns";
import { PUZZLE_TEMPLATES } from "./puzzles";
import { SHAPE_TEMPLATES } from "./shapes";

export const MORE_TEMPLATES = {
  ...NUMBER_TEMPLATES,
  ...PATTERN_TEMPLATES,
  ...FRACTION_TEMPLATES,
  ...ALGEBRA_TEMPLATES,
  ...MEASUREMENT_TEMPLATES,
  ...SHAPE_TEMPLATES,
  ...DATA_TEMPLATES,
  ...PUZZLE_TEMPLATES,
  ...EMS_TEMPLATES,
  ...FOUNDATION_TEMPLATES,
} as const;
