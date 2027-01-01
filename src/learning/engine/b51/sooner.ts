/**
 * Issue #168: the joined line plus earlier help after a missed memory check. NOT SELECTABLE: no
 * pack lists this version and no setting chooses it, so no child can meet it. It exists for the
 * safety simulation (sooner.test.ts), ChatGPT's review and a teacher's check. The founder approved
 * the measure in principle on 31 December 2026, "subject to educational testing and teacher
 * validation"; activation needs a separate approval.
 *
 * What changes: a memory check is missed by a child who practised in the 7 days before, and the
 * mix-up did not show. As before, practice alone comes first, with no lesson. New: when under
 * `progress.lowShare` of the last `progress.recent` answers alone are right (v4.3's own measure and
 * numbers), the next sitting teaches: the explanation that helped before, once more; if it was
 * already given again, or none helped, the one not given yet; and if nothing is left, no lesson.
 * Each explanation then has its own fair try (the same number of answers alone) before the next.
 * Requests to a grown-up keep their own reviews and come no sooner.
 */
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import type { EngineRulesB51 } from "./rules";

export const ENGINE_RULES_V43_B51_SOONER: EngineRulesB51 = {
  ...ENGINE_RULES_V43_B51_JOINED,
  version: "v4.3-b51-sooner",
  soonerHelp: true,
};
