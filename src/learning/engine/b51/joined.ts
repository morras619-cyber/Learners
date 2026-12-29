/**
 * WP05 05A (issues #90 and #51): the ONE future line of the Brain, for testing only. It joins the
 * two switched-off steps built on the reviewed slice: the transfer check (question 357) and the
 * proposed repeated-kind rule (question 452, not approved). Nothing else.
 *
 * It cannot reach a child. No subject pack lists it, no setting chooses it, and config still
 * refuses B51_TRANSFER together with B51_REPEATED_KIND. Only the tests beside this file run it,
 * with made-up children (joined.test.ts, which also checks that nothing else imports it).
 *
 * NOT part of it, because each is still held: a journey on a skill without a named mix-up and the
 * step back inside a journey (both need v4.4's `reteach`), and teaching again on the same day
 * (v4.5's `sameDay`). The table of what each version can do: docs/specs/brain-versions.md.
 */
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
  type EngineRulesB51,
} from "./rules";

export const ENGINE_RULES_V43_B51_JOINED: EngineRulesB51 = {
  ...ENGINE_RULES_V43_B51,
  version: "v4.3-b51-joined",
  transfer: ENGINE_RULES_V43_B51_TRANSFER.transfer,
  repeatedKind: ENGINE_RULES_V43_B51_KIND.repeatedKind,
};
