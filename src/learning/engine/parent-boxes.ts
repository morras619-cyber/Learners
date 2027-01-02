/**
 * The teaching journeys on the parent's learning page, one box each: the ONE parent projection
 * (A-B51-3, F2). The page and any check of what the parent sees use this one function, so no
 * second account of the evidence exists. Scoped to the signed-in parent's family (parentJourneys
 * and parentHeadsUps read through getChild: another family's child throws ChildNotFoundError).
 *
 * The boxes are built exactly as the page built them before A-B51-3, except that an early
 * warning is left out while the parent's consent is withdrawn (OQ344). A "v4.3-b51" journey alone
 * also carries the parent update (G5, b51/parent-update.ts), and only while the parent's consent
 * for the child stands (spec 0.9.5).
 */
import "server-only";
import type { Db } from "@/db/client";
import { hasCurrentConsent } from "@/lib/consent";
import { loginableChild } from "@/lib/family-device";
import { saDayStart } from "@/lib/calendar";
import { doubtedJourneys } from "@/practice/taught-skills";
import { familyTargetHistory } from "./b51/history";
import { parentUpdateOf, type ParentUpdate, type ParentUpdateFacts } from "./b51/parent-update";
import { reconsideredWords } from "./b51/parent-update-words";
import { kindsInRequest, mixUpAtRequest } from "./b51/review";
import {
  headsUpWords,
  MIX_UP_UNKNOWN,
  journeyFocusWords,
  journeyForParent,
  type ParentJourneyView,
} from "./parent-words";
import { parentHeadsUps } from "./sitting";
import { QUESTIONS_CHANGED, parentJourneys } from "./store";

export type ParentJourneyBox = {
  mixUpText: string;
  /** No mix-up is named: `mixUpText` says what is practised. Absent when one is. */
  noMixUp?: true;
  doTogether: string;
  /** Which time this is taught (a round stopped because the questions changed is not counted). */
  episode: number;
  view: ParentJourneyView;
  /** The gentle heads-up (early help, only where switched on), or none. */
  headsUp?: ReturnType<typeof headsUpWords> | null;
  /** A-B51-3 (G5): the parent update, only on a "v4.3-b51" journey. Absent on every other. */
  update?: ParentUpdate;
  /** A-B51-3: set on a "v4.3-b51" journey only (with or without an update): its box never
   * shows the default "Nothing for you to do now." line (OQ327). */
  b51?: true;
  /** Any engine: closed because another part of the skill asked for a grown-up (D3), so its box
   * never says there is nothing to do. Absent otherwise. */
  closedAtRequest?: true;
};

/** The "Next" line of a finished "v4.3-b51" journey whose request is not shown (no consent). */
export const REQUEST_WITHOUT_CONSENT = "No new lessons on this part for now.";

const ended = (j: ParentJourneyBox) =>
  j.view.label === "Finished" || j.view.label === "Stopped early";

/**
 * Everything the page needs to show the journeys: the rows, and the boxes of one skill
 * (`boxesOf`, open journeys first, then the finished or stopped ones).
 */
export async function parentJourneyBoxes(
  db: Db,
  parentId: string,
  childId: string,
  nickname: string,
  today: string,
  opts: { teachingEngine: boolean },
) {
  // I4: the teaching journeys (only where the teaching engine runs: never in production).
  const own = opts.teachingEngine ? await parentJourneys(db, parentId, childId) : [];
  // The box says what the other pages say: the one reader of the journeys' results (#167).
  const doubted = own.length
    ? await doubtedJourneys(db, childId, saDayStart(today))
    : new Set<string>();
  const rows = own.map((r) => (doubted.has(r.id) ? { ...r, doubted: true as const } : r));
  // Early help (founder decision 1): a gentle note on hard journeys, never in production.
  const warnings = await parentHeadsUps(db, parentId, childId);
  /** Question 300: the request's own record that the first mix-up no longer shows. */
  const changedAt = (r: (typeof rows)[number]) => {
    const asked = r.b51 && r.decisions.findLast((d) => d.kind === "parent_suggested");
    return asked ? mixUpAtRequest(asked.note) : null;
  };
  const mixUps = await db.misconception.findMany({
    where: { code: { in: rows.flatMap((r) => [r.mixUp ?? [], changedAt(r)?.now ?? []].flat()) } },
    select: { code: true, parentText: true, doTogether: true },
  });
  // G5: the update's facts for each "v4.3-b51" journey, read once (no query otherwise).
  const b51Rows = rows.filter((r) => r.b51);
  // Spec 0.9.5: no update for a child whose consent is withdrawn: the parent's current account
  // consent (hasCurrentConsent, every notice at its current version) and the consent for this
  // child must both still stand.
  // OQ344 (founder, 25 December 2026): early warnings too, on every engine version.
  const consented =
    (b51Rows.length > 0 || warnings.length > 0) &&
    (await hasCurrentConsent(db, parentId)) &&
    (await db.learnerProfile.count({ where: { id: childId, ...loginableChild(parentId) } })) > 0;
  const headsUps = consented ? warnings : [];
  const deliveries = new Map<string, ParentUpdateFacts["deliveries"]>();
  if (consented)
    for (const skillId of new Set(b51Rows.map((r) => r.b51!.skillId))) {
      const h = await familyTargetHistory(db, parentId, childId, skillId);
      for (const e of h.episodes) deliveries.set(e.journeyId, e.deliveries);
    }

  /** One journey's box (`boxesOf` shows a skill's boxes in the page's order). */
  const boxOf = (r: (typeof rows)[number], skillName: string): ParentJourneyBox => {
    const m = r.mixUp ? mixUps.find((x) => x.code === r.mixUp) : undefined;
    // Decision 268: a skill-gap journey says the cause is not known yet (no mix-up named).
    const mixUpText = journeyFocusWords(
      r.basis,
      skillName.toLowerCase(),
      r.mixUp ? (m?.parentText ?? MIX_UP_UNKNOWN) : null,
    );
    const view = journeyForParent(r, nickname, today);
    const box: ParentJourneyBox = {
      mixUpText,
      ...((r.basis === "skill_gap" || !r.mixUp) && { noMixUp: true as const }),
      doTogether: m?.doTogether ?? "Work through a few examples together, away from the screen.",
      // A round stopped because the questions changed is not counted as a time taught.
      episode:
        rows.filter(
          (x) =>
            x.skillCode === r.skillCode &&
            x.mixUp === r.mixUp &&
            x.basis === r.basis &&
            x.episode < r.episode &&
            x.closedReason !== QUESTIONS_CHANGED,
        ).length + 1,
      view,
      headsUp: (() => {
        const h = headsUps.find((x) => x.journeyId === r.id);
        return h ? headsUpWords(nickname, skillName, h.anotherWay, h.note) : null;
      })(),
      ...(r.closedReason === "closed_at_request" && { closedAtRequest: true as const }),
    };
    if (!r.b51) return box;
    // Without consent the request is never shown in the older form either (it asks the parent
    // to teach). Early warnings are already left out above, on every engine version.
    if (!consented)
      return {
        ...box,
        b51: true as const,
        view: view.parentAsked
          ? { ...view, parentAsked: null, next: REQUEST_WITHOUT_CONSENT }
          : view,
      };
    const changed = changedAt(r);
    const nowText =
      changed?.now && (mixUps.find((x) => x.code === changed.now)?.parentText ?? MIX_UP_UNKNOWN);
    const update = parentUpdateOf({
      name: nickname,
      skillName,
      finding: changed ? reconsideredWords(mixUpText, nowText || null) : mixUpText,
      deliveries: deliveries.get(r.id) ?? [],
      reviews: r.b51.reviews,
      next: r.b51.next,
      phase: r.phase,
      finished: r.finished,
      requested: r.decisions.some((d) => d.kind === "parent_suggested"),
      // This time or an earlier time on the same difficulty: "not yet shown" must be true of both.
      confirmedBefore: rows.some(
        (x) =>
          x.skillCode === r.skillCode &&
          x.mixUp === r.mixUp &&
          x.basis === r.basis &&
          x.episode <= r.episode &&
          x.decisions.some((d) => d.kind === "independent_confirmed"),
      ),
      kinds: kindsInRequest(r.decisions.findLast((d) => d.kind === "parent_suggested")?.note ?? ""),
      closedAtRequest: r.closedReason === "closed_at_request",
      before: r.observed ? { answers: r.observed.answers, right: r.observed.right } : null,
      answers: r.answers,
      ...(r.b51.cameBack && { cameBack: r.b51.cameBack }),
    });
    return { ...box, b51: true as const, update };
  };
  const boxesOf = (code: string, skillName: string): ParentJourneyBox[] =>
    rows
      .filter((r) => r.skillCode === code)
      .map((r) => boxOf(r, skillName))
      // Open journeys first, then the finished or stopped ones.
      .sort((a, b) => Number(ended(a)) - Number(ended(b)));

  return { rows, boxOf, boxesOf };
}
