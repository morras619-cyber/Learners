/**
 * How sure we are about a child's progress on one objective. Deliberately cautious:
 *
 *  - "Needs practice" (the weak-topic flag) needs AT LEAST 6 answers spread over AT LEAST
 *    2 separate sessions, with fewer than half of the recent answers right. One bad session
 *    can never cause it.
 *  - "Strong" needs at least 8 answers over at least 2 sessions, with 80%+ of recent answers
 *    right.
 *  - "Strong" also needs the child to be working at the ATP's own numbers (difficulty level 3),
 *    so doing well on the easier levels alone shows "Building confidence".
 *  - Only the most recent 10 answers count towards "recent", so a child who improves sees it.
 *
 * Labels for parents: Getting started / Building confidence / Strong. Children never see
 * the needs-practice flag.
 */
export const RECENT_WINDOW = 10;
export const WEAK = { minAttempts: 6, minSessions: 2, belowAccuracy: 0.5 } as const;
export const STRONG = { minAttempts: 8, minSessions: 2, atLeastAccuracy: 0.8 } as const;
export const BUILDING = { minAttempts: 4, atLeastAccuracy: 0.5 } as const;

export type MasteryInput = {
  attempts: number;
  sessions: number;
  /** Results of the most recent answers, newest last (at most RECENT_WINDOW are used). */
  recent: boolean[];
  /** Is the child working at the ATP's own numbers (level 3)? "Strong" needs this. */
  atTopLevel?: boolean;
};

export type MasteryResult = {
  level: "not_started" | "getting_started" | "building_confidence" | "strong";
  needsPractice: boolean;
};

export function computeMastery({
  attempts,
  sessions,
  recent,
  atTopLevel = true,
}: MasteryInput): MasteryResult {
  if (attempts === 0) return { level: "not_started", needsPractice: false };
  const window = recent.slice(-RECENT_WINDOW);
  const accuracy = window.filter(Boolean).length / window.length;

  const needsPractice =
    attempts >= WEAK.minAttempts && sessions >= WEAK.minSessions && accuracy < WEAK.belowAccuracy;

  let level: MasteryResult["level"] = "getting_started";
  if (
    atTopLevel &&
    attempts >= STRONG.minAttempts &&
    sessions >= STRONG.minSessions &&
    accuracy >= STRONG.atLeastAccuracy
  ) {
    level = "strong";
  } else if (attempts >= BUILDING.minAttempts && accuracy >= BUILDING.atLeastAccuracy) {
    level = "building_confidence";
  }
  return { level, needsPractice };
}

export const LEVEL_LABELS: Record<MasteryResult["level"], string> = {
  not_started: "Not started",
  getting_started: "Getting started",
  building_confidence: "Building confidence",
  strong: "Strong",
};
