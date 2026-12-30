/**
 * WP05 05A (issues #90 and #51): the ONE future line of the Brain. It joins the
 * two switched-off steps built on the reviewed slice: the transfer check (question 357) and the
 * proposed repeated-kind rule (question 452, not approved). It also carries the two corrections to
 * "can do it alone" approved for the new Brain only (issue #91, questions 334 and 339): every
 * check answer since the current block began is read, the decision day's last one too, and only a
 * right answer shows a second day or a second kind of question. Nothing else. A wrong first try in
 * practice on that day does not delay the claim (open question 575).
 *
 * It is OFF: only B51_JOINED (with B51_SLICE1) chooses it for new journeys. Config refuses that in
 * production and together with either single step. Made-up children only, until ChatGPT's
 * independent review and the founder's own activation decision (joined.test.ts, whole-day.test.ts).
 *
 * NOT part of it, because each is still held: a journey on a skill without a named mix-up and the
 * step back inside a journey (both need v4.4's `reteach`), and teaching again on the same day
 * (v4.5's `sameDay`). The table of what each version can do: docs/specs/brain-versions.md.
 */
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
  JOINED_VERSION,
  type EngineRulesB51,
} from "./rules";

export const ENGINE_RULES_V43_B51_JOINED: EngineRulesB51 = {
  ...ENGINE_RULES_V43_B51,
  version: JOINED_VERSION,
  transfer: ENGINE_RULES_V43_B51_TRANSFER.transfer,
  repeatedKind: ENGINE_RULES_V43_B51_KIND.repeatedKind,
  wholeDay: true,
};
