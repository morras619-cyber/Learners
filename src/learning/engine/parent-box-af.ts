/**
 * OQ346: one journey box of the parent's learning page, in Afrikaans.
 *
 * parentJourneyBoxes (parent-boxes.ts) stays the ONE projection: it decides what the parent may
 * see (the family check, consent, the request, the update) and builds the box in English. This
 * file only puts that same box into Afrikaans: the journey's own sentences from the same stored
 * row, and the update and the heads-up by which catalogue sentence they are. It reads no
 * database and decides nothing. A sentence it does not recognise becomes a safe general
 * Afrikaans one, never raw English.
 */
import type { ParentUpdate } from "./b51/parent-update";
import {
  parentUpdateWords,
  reconsideredWords,
  type DeliveredKind,
} from "./b51/parent-update-words";
import { mixUpAtRequest } from "./b51/review";
import type { ParentJourneyBox } from "./parent-boxes";
import { DO_TOGETHER_AF, MIX_UPS_AF, MIX_UP_UNKNOWN_AF, skillNameAf } from "./parent-content-af";
import {
  headsUpWords,
  journeyFocusWords,
  journeyForParent,
  type HeadsUpNote,
  type HeadsUpWords,
  type ParentJourneyInput,
} from "./parent-words";
import { PARENT_WORDS_AF } from "./parent-words-af";

export type BoxSkill = {
  code: string;
  /** The English parent name the English box was built with. */
  name: string;
  childNameAf?: string | null;
};

const HEADS_UPS: [boolean, HeadsUpNote][] = [
  [false, "heads-up"],
  [true, "heads-up"],
  [false, "progress-with-help"],
];

function headsUpAf(en: HeadsUpWords, child: string, skill: BoxSkill, nameAf: string): HeadsUpWords {
  const same = HEADS_UPS.find(([way, note]) => {
    const w = headsUpWords(child, skill.name, way, note);
    return w.title === en.title && w.doing === en.doing;
  });
  if (same) return headsUpWords(child, nameAf, ...same, "af");
  // An unknown note: only that it has not clicked yet and that Wraggies is watching.
  return {
    ...headsUpWords(child, nameAf, false, "heads-up", "af"),
    doing: "Wraggies hou dop hoe die volgende vrae gaan.",
  };
}

const EN = parentUpdateWords("en");
const AF = parentUpdateWords("af");
const DELIVERED = Object.keys(EN.did) as DeliveredKind[];
const DID_UNKNOWN = "Nog 'n aktiwiteit hieroor.";

function updateAf(u: ParentUpdate, child: string, nameAf: string, finding: string): ParentUpdate {
  const nothingYet = EN.didNothingYet(child);
  const known = u.did.items.filter((x) => x !== nothingYet);
  const did = known.map((x) => {
    const kind = DELIVERED.find((k) => EN.did[k](child) === x);
    return kind ? AF.did[kind](child) : DID_UNKNOWN;
  });
  const { intended } = u.next;
  const { word } = u.change;
  return {
    heading: AF.heading,
    learning: AF.learning(child, nameAf.toLowerCase()),
    hard: { title: AF.hardTitle, text: finding },
    did: { title: AF.didTitle, items: did.length ? did : [AF.didNothingYet(child)] },
    next: { title: AF.nextTitle, planned: true, intended, text: AF.next[intended](child) },
    change: { title: AF.changeTitle, word, text: AF.change[word](child) },
    request: u.request && {
      title: AF.requestTitle,
      // Done alone before, or not yet: the same as the English sentence says.
      tried: AF.requestTried(
        child,
        did,
        u.request.tried.endsWith(EN.requestTried(child, [], true)),
      ),
      ask: AF.requestAsk(child, nameAf.toLowerCase()),
      noRush: AF.requestNoRush(child),
    },
    noActionLine: u.noActionLine,
  };
}

/** `box` (built from `row` by parentJourneyBoxes) in Afrikaans. */
export function boxInAfrikaans(
  box: ParentJourneyBox,
  row: ParentJourneyInput,
  o: { child: string; skill: BoxSkill; today: string },
): ParentJourneyBox {
  const nameAf = skillNameAf(o.skill.code, o.skill.childNameAf);
  const mixUp = row.mixUp ? MIX_UPS_AF[row.mixUp] : undefined;
  const mixUpText = journeyFocusWords(
    row.basis,
    nameAf.toLowerCase(),
    row.mixUp ? (mixUp?.parentText ?? MIX_UP_UNKNOWN_AF) : null,
    "af",
  );
  // Question 300, as in parent-boxes.ts: a request about a mix-up that no longer shows says so.
  const asked = box.b51 && row.decisions.findLast((d) => d.kind === "parent_suggested");
  const changed = asked ? mixUpAtRequest(asked.note) : null;
  const finding = changed
    ? reconsideredWords(
        mixUpText,
        changed.now && (MIX_UPS_AF[changed.now]?.parentText ?? MIX_UP_UNKNOWN_AF),
        "af",
      )
    : mixUpText;
  const view = journeyForParent(row, o.child, o.today, "af");
  // The projection withheld the request (consent withdrawn): it stays withheld here.
  const withheld = view.parentAsked !== null && box.view.parentAsked === null;
  return {
    mixUpText,
    ...((row.basis === "skill_gap" || !row.mixUp) && { noMixUp: true as const }),
    doTogether: mixUp?.doTogether ?? DO_TOGETHER_AF,
    episode: box.episode,
    view: withheld
      ? { ...view, parentAsked: null, next: PARENT_WORDS_AF.journey.closedAtRequest.next }
      : view,
    headsUp: box.headsUp ? headsUpAf(box.headsUp, o.child, o.skill, nameAf) : null,
    ...(box.update && { update: updateAf(box.update, o.child, nameAf, finding) }),
    ...(box.b51 && { b51: box.b51 }),
    ...(box.closedAtRequest && { closedAtRequest: box.closedAtRequest }),
  };
}
