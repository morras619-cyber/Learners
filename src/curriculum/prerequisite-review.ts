/**
 * "What does a child need first?" (#39, WP08): one decision on every link of the maths skill map,
 * from the separate checks that were made of it, and the rules that keep an unapproved link out.
 *
 * It is a REVIEW LAYER on the existing map (maths-skill-map.ts), not a second map: every row keeps
 * the map's own link ID and key, and the checkers' original files stay untouched beside it
 * (docs/review/prerequisites/originals/). Every check so far was made by AI. No teacher has
 * approved any link, so the number of links the app may use is ZERO, and nothing in the app,
 * the database or the planner reads this file.
 *
 * Direction: `from` is the EARLIER goal, `to` the LATER goal that needs it.
 */

export type Status = "genuine-dependency" | "curriculum-order-only" | "uncertain";

export type Disposition = {
  id: string;
  /** L: a link of the map. P: a link proposed by the first check. X: one added by the second. */
  set: "L" | "P" | "X";
  key: string | null;
  kind: string;
  from: string;
  /** What the source names: a topic, or a term and its weeks. Never read as "every goal in it". */
  placedAt: string;
  /** The exact later goals the step was seen in. Empty: none could be named. */
  to: string[];
  status: Status;
  relation: string | null;
  /** The step of the later work that uses the earlier skill, or why there is none. */
  step: string | null;
  /** The link holds only under this condition (a method, a kind of number). */
  onlyWhen: string | null;
  /** A right way to do the later work without the earlier skill. */
  otherWay: string | null;
  /** A question that tells this gap apart, with its answer. A draft for the teacher, not content. */
  probe: { question: string; answer: string } | null;
  checks: { first: string; second: string | null };
  /** Why the decision differs from the first check; null when it does not. */
  changed: string | null;
  source: { document: string; version: string | null; page: number | null } | null;
  /** How Wraggies can practise the earlier goal today (draft questions), from the map. */
  practice: "questions" | "activity" | "later" | "skill" | null;
  /** Only a teacher's own decision on this exact row. Never filled by AI. */
  teacher: null;
};

export type Edge = { id: string; from: string; to: string; onlyWhen: string | null };

/** Every needed link as one line from an earlier goal to one exact later goal. */
export const edgesOf = (rows: readonly Disposition[]): Edge[] =>
  rows
    .filter((r) => r.status === "genuine-dependency")
    .flatMap((r) => r.to.map((to) => ({ id: r.id, from: r.from, to, onlyWhen: r.onlyWhen })));

export type Route = { from: string; to: string; onlyWhen: string | null; ids: string[] };

/**
 * The same link named by several sources is one route: it keeps every source, and it does not
 * weigh more. A link with another condition stays a route of its own.
 */
export function routesOf(edges: readonly Edge[]): Route[] {
  const by = new Map<string, Route>();
  for (const e of edges) {
    const key = JSON.stringify([e.from, e.to, e.onlyWhen]);
    const r = by.get(key);
    if (!r) by.set(key, { from: e.from, to: e.to, onlyWhen: e.onlyWhen, ids: [e.id] });
    else if (!r.ids.includes(e.id)) r.ids.push(e.id);
  }
  return [...by.values()];
}

export type Goal = { code: string; grade: number; term: number };
export type Problem = {
  kind: "no-such-goal" | "itself" | "later-goal-taught-first" | "circle" | "checks-contradict";
  ids: string[];
  about: string;
};

/** What is wrong with a set of links. A link with any problem may never be used. */
export function graphProblems(
  edges: readonly Edge[],
  goals: ReadonlyMap<string, Goal>,
  rows: readonly Disposition[] = [],
): Problem[] {
  const out: Problem[] = [];
  const time = (g: Goal) => g.grade * 10 + g.term;
  for (const e of edges) {
    const [a, b] = [goals.get(e.from), goals.get(e.to)];
    const about = `${e.from} -> ${e.to}`;
    if (!a || !b) out.push({ kind: "no-such-goal", ids: [e.id], about });
    if (e.from === e.to) out.push({ kind: "itself", ids: [e.id], about });
    else if (a && b && time(a) > time(b))
      out.push({ kind: "later-goal-taught-first", ids: [e.id], about });
  }
  for (const circle of circles(edges))
    out.push({
      kind: "circle",
      ids: [
        ...new Set(
          edges.filter((e) => circle.includes(e.from) && circle.includes(e.to)).map((e) => e.id),
        ),
      ],
      about: circle.join(", "),
    });
  // One source says "needed", another row about exactly the same two goals does not.
  for (const r of rows) {
    if (r.status === "genuine-dependency" || r.to.length !== 1) continue;
    const same = edges.filter((e) => e.from === r.from && e.to === r.to[0]);
    if (same.length > 0)
      out.push({
        kind: "checks-contradict",
        ids: [...new Set(same.map((e) => e.id)), r.id],
        about: `${r.from} -> ${r.to[0]}`,
      });
  }
  return out;
}

/** Groups of goals that need each other in a circle (Tarjan). A goal that needs itself is not one. */
function circles(edges: readonly Edge[]): string[][] {
  const next = new Map<string, string[]>();
  for (const e of edges) next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
  const at = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const out: string[][] = [];
  const visit = (v: string) => {
    at.set(v, at.size);
    low.set(v, at.get(v)!);
    stack.push(v);
    for (const w of next.get(v) ?? []) {
      if (!at.has(w)) {
        visit(w);
        low.set(v, Math.min(low.get(v)!, low.get(w)!));
      } else if (stack.includes(w)) low.set(v, Math.min(low.get(v)!, at.get(w)!));
    }
    if (low.get(v) === at.get(v)) {
      const group = stack.splice(stack.indexOf(v));
      if (group.length > 1) out.push(group.sort());
    }
  };
  for (const v of next.keys()) if (!at.has(v)) visit(v);
  return out;
}

/** A teacher's decision on one exact link. It approves that link only, never the map. */
export type Approval = {
  from: string;
  to: string;
  onlyWhen: string | null;
  mapVersion: string;
  curriculumVersion: string;
  decision: "yes" | "no" | "change";
  reviewer: "teacher" | "ai" | "founder" | "unknown";
};

/** Everything the caller must be able to show at the moment a link would be used. */
export type Situation = {
  mapVersion: string;
  curriculumVersion: string;
  goals: ReadonlyMap<string, Goal>;
  /** Codes no longer taught in this curriculum version. */
  retired: ReadonlySet<string>;
  approvals: readonly Approval[];
  /** The founder has switched the use of these links on for the running app. */
  runtimeAllowed: boolean;
  child: { grade: number; language: "en" | "af" };
  /** The conditions known to be true of the child's own work; unknown is not true. */
  knownTrue: ReadonlySet<string>;
  /** Lessons and checks for the EARLIER goal. */
  lesson: Material | null;
  check: (Material & { newToChild: boolean }) | null;
};
export type Material = {
  goal: string;
  approved: boolean;
  held: boolean;
  languages: readonly ("en" | "af")[];
};

export type Refusal =
  | "not-found-needed"
  | "graph-problem"
  | "no-teacher-approval"
  | "teacher-said-no"
  | "approved-for-another-version"
  | "condition-not-known"
  | "goal-missing-or-retired"
  | "not-for-this-grade"
  | "no-usable-lesson"
  | "no-usable-check"
  | "not-switched-on";

/**
 * May this link send a child back to earlier work? Only when NOTHING is missing: an empty list.
 * Anything unknown refuses. A row in a database, an AI check or a name in a source is no approval.
 */
export function refusals(
  route: Pick<Route, "from" | "to" | "onlyWhen" | "ids">,
  rows: readonly Disposition[],
  problems: readonly Problem[],
  s: Situation,
): Refusal[] {
  const out = new Set<Refusal>();
  const mine = rows.filter((r) => route.ids.includes(r.id));
  if (
    mine.length === 0 ||
    mine.length !== new Set(route.ids).size ||
    !mine.every(
      (r) =>
        r.status === "genuine-dependency" &&
        r.from === route.from &&
        r.to.includes(route.to) &&
        r.onlyWhen === route.onlyWhen,
    )
  )
    out.add("not-found-needed");
  if (problems.some((p) => p.ids.some((id) => route.ids.includes(id)))) out.add("graph-problem");

  const about = s.approvals.filter(
    (a) =>
      a.reviewer === "teacher" &&
      a.from === route.from &&
      a.to === route.to &&
      a.onlyWhen === route.onlyWhen,
  );
  const now = about.filter(
    (a) => a.mapVersion === s.mapVersion && a.curriculumVersion === s.curriculumVersion,
  );
  if (about.length === 0) out.add("no-teacher-approval");
  else if (now.length === 0) out.add("approved-for-another-version");
  else if (now.some((a) => a.decision !== "yes")) out.add("teacher-said-no");

  if (route.onlyWhen !== null && !s.knownTrue.has(route.onlyWhen)) out.add("condition-not-known");

  const [from, to] = [s.goals.get(route.from), s.goals.get(route.to)];
  if (!from || !to || s.retired.has(route.from) || s.retired.has(route.to))
    out.add("goal-missing-or-retired");
  // The later goal is the child's own work now; the earlier one is never above the child's grade.
  if (to?.grade !== s.child.grade || (from && from.grade > s.child.grade))
    out.add("not-for-this-grade");

  const usable = (m: Material | null) =>
    m !== null &&
    m.goal === route.from &&
    m.approved &&
    !m.held &&
    m.languages.includes(s.child.language);
  if (!usable(s.lesson)) out.add("no-usable-lesson");
  if (!usable(s.check) || !s.check?.newToChild) out.add("no-usable-check");
  if (!s.runtimeAllowed) out.add("not-switched-on");
  return [...out];
}
