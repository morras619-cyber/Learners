/**
 * A-B51-3 step 10: the approved D3 and D5 checks for "v4.3-b51" ONLY (founder approval with
 * clarifications, 25 December 2026). In that version they replace two rows of the standard:
 * the whole-skill 14-day rest and "no automatic restart ... after the rest" (standard.ts
 * D3_SUPERSEDED). v4.3, v4.4 and v4.5 keep both rows, and every other check, unchanged.
 *
 * Read from what was stored and from the parent box as it is RENDERED, not from the Brain's own
 * conclusions, wherever the founder asked for independence:
 *   - who needed a grown-up comes from how the made-up child was built and from the stored
 *     answers, never from the engine's request or review;
 *   - what the parent sees comes from the page's HTML, never from the shared display rule.
 *
 * Whether the CHILD chose to come back cannot be seen in a simulated run: D3_CHOICE_ROUTE_TESTS
 * names the route tests that verify it. It is NOT OBSERVABLE here and never counted as passed.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyBox } from "@/app/account/children/[childId]/learning/JourneyBox";
import type { Db } from "@/db/client";
import { withdrawAccountConsent } from "@/lib/consent";
import { todayInSA } from "@/lib/calendar";
import { parentJourneyBoxes } from "@/learning/engine/parent-boxes";
import { showsNothingToDo } from "@/learning/engine/parent-box-rules";
import { headsUpWords } from "@/learning/engine/parent-words";
import { ENGINE_RULES } from "@/learning/engine/rules";
import { parentHeadsUps } from "@/learning/engine/sitting";
import { parentUpdateWords, type DeliveredKind } from "@/learning/engine/b51/parent-update-words";
import {
  ANOTHER_WAY,
  BANNED_PARENT_WORDS,
  EXPLANATION_A,
  EXPLANATION_B,
  NOTHING_TO_DO,
  type CheckResult,
  type SliceChild,
  type SliceJourney,
  type Strategy,
} from "./b51-slice1-checks";

/** Where the child's own choice to come back is verified (file, exact test title). */
export const D3_CHOICE_ROUTE_TESTS: readonly { file: string; title: string }[] = [
  {
    file: "../engine/b51/journey-route.db.test.ts",
    title:
      "no journey, no card offering one, no teaching sitting; the switch off starts one as before",
  },
  {
    file: "../engine/b51/journey-route.db.test.ts",
    title:
      "after the request the child may choose a new check on the skill: nothing starts by itself, and it holds no teaching",
  },
  {
    file: "../engine/b51/routes.db.test.ts",
    title: "a journey under way closes at the request and never resumes teaching",
  },
  {
    file: "../engine/b51/routes.db.test.ts",
    title: "a journey waiting for a memory check keeps that check (OQ323), then closes",
  },
];

/** What one journey's record holds, beside SliceJourney. */
export type JourneyRecord = {
  id: string;
  open: boolean;
  /** The stored event types, in order. */
  types: string[];
  /** The stored answer ids, in the record's order. */
  askIds: string[];
  /** Answers saved in the journey's own (not extra) sittings, by the time they were given. */
  sittingAnswerIds: string[];
  /** Calendar day of each stored decision. */
  decisionDays: number[];
  basis: string;
  /** Calendar days of the stored reviews that found "not improving" (spec 0.9.1; never outcome b). */
  notImprovingDays: number[];
};

/** One journey box of the parent's page, rendered. */
export type RenderedBox = {
  journeyId: string;
  skill: string;
  b51: boolean;
  /** The page's words (HTML entities decoded, tags out). */
  text: string;
  /** The "What Wraggies did" lines, read from the HTML; null: no update on the box. */
  did: string[] | null;
  ruleSaysNothingToDo: boolean;
};

export type B51Child = {
  child: SliceChild;
  records: Map<string, JourneyRecord>;
  /** Lessons given outside a journey, from the run's own log (their target is the skill). */
  lessonsAlone: { skill: string; strategy: Strategy; day: number }[];
  boxes: RenderedBox[];
  headsUps: { journeyId: string; words: string[] }[];
  /** The boxes once more after the parent's consent was withdrawn (the run's last step). */
  boxesWithoutConsent: RenderedBox[];
  /** The child's name as the page uses it, and every mix-up wording in the bank. */
  mixUpWords: { code: string; text: string }[];
};

export const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** The lines under "What Wraggies did", from the page's HTML. */
export function didLines(html: string): string[] | null {
  const m = /<ul[^>]*data-testid="update-did"[^>]*>([\s\S]*?)<\/ul>/.exec(html);
  return m ? [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => decode(x[1])) : null;
}

const stringsIn = (x: unknown): string[] =>
  typeof x === "string"
    ? [x]
    : x && typeof x === "object"
      ? Object.values(x).flatMap(stringsIn)
      : [];

export async function renderedBoxes(
  db: Db,
  parentId: string,
  childId: string,
  name: string,
  now: Date,
): Promise<RenderedBox[]> {
  const { rows, boxOf } = await parentJourneyBoxes(db, parentId, childId, name, todayInSA(now), {
    teachingEngine: true,
  });
  const skills = await db.diagnosticSkill.findMany({
    where: { code: { in: rows.map((r) => r.skillCode) } },
    select: { code: true, name: true },
  });
  const out: RenderedBox[] = [];
  for (const k of skills) {
    for (const r of rows.filter((x) => x.skillCode === k.code)) {
      const box = boxOf(r, k.name);
      const html = renderToStaticMarkup(createElement(JourneyBox, box));
      out.push({
        journeyId: r.id,
        skill: k.code,
        b51: box.b51 === true,
        text: decode(html),
        did: didLines(html),
        ruleSaysNothingToDo: showsNothingToDo(box),
      });
    }
  }
  return out;
}

/** The extra facts of one run, read once at its end. LAST: it withdraws the parents' consent. */
export async function collectB51(
  db: Db,
  kids: readonly SliceChild[],
  families: ReadonlyMap<string, { parentId: string; childId: string }>,
  end: Date,
  calendarDay: (d: Date) => number,
  logs: ReadonlyMap<string, readonly string[]>,
): Promise<B51Child[]> {
  const bank = await db.misconception.findMany({ select: { code: true, parentText: true } });
  const out: B51Child[] = [];
  for (const child of kids) {
    const f = families.get(child.name)!;
    const rows = await db.skillJourney.findMany({
      where: { learnerProfileId: f.childId },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    const records = new Map<string, JourneyRecord>();
    for (const r of rows) {
      const events = r.events as {
        type: string;
        attemptId?: string;
        day?: number;
        improving?: boolean;
        outcome?: string;
      }[];
      const notImprovingDays: number[] = [];
      let day = 0;
      for (const e of events) {
        if (e.type === "visit") day = e.day ?? day;
        if (e.type === "review" && e.improving === false && e.outcome !== "b")
          notImprovingDays.push(calendarDay(new Date(r.startedOn.getTime() + day * 86_400_000)));
      }
      const mine = child.sittings.filter((s) => s.journeyId === r.id && !s.extra).map((s) => s.id);
      const answers = await db.attempt.findMany({
        where: { practiceSessionId: { in: mine } },
        orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
        select: { id: true },
      });
      records.set(r.id, {
        id: r.id,
        open: r.open === true,
        types: events.map((e) => e.type),
        askIds: events.flatMap((e) => (e.type === "ask" ? [e.attemptId ?? "(no id)"] : [])),
        sittingAnswerIds: answers.map((a) => a.id),
        decisionDays: r.decisions.map((d) => calendarDay(d.decidedOn)),
        basis: r.basis,
        notImprovingDays,
      });
    }
    const heads = await parentHeadsUps(db, f.parentId, f.childId);
    const names = new Map(
      (await db.diagnosticSkill.findMany({ select: { code: true, name: true } })).map((k) => [
        k.code,
        k.name,
      ]),
    );
    const boxes = await renderedBoxes(db, f.parentId, f.childId, child.name, end);
    const headsUps = heads.map((h) => {
      const skill = child.journeys.find((j) => j.id === h.journeyId)!.skill;
      const words = headsUpWords(child.name, names.get(skill) ?? skill, h.anotherWay, h.note);
      return { journeyId: h.journeyId, words: stringsIn(words) };
    });
    out.push({
      child,
      records,
      lessonsAlone: lessonsAloneIn(logs.get(child.name) ?? []),
      boxes,
      headsUps,
      boxesWithoutConsent: [],
      mixUpWords: bank.map((m) => ({ code: m.code, text: m.parentText })),
    });
  }
  for (const k of out) {
    const f = families.get(k.child.name)!;
    await withdrawAccountConsent(db, f.parentId);
    k.boxesWithoutConsent = await renderedBoxes(db, f.parentId, f.childId, k.child.name, end);
  }
  return out;
}

/** "day 5: lesson FR6-ADDSUB (explanation 1, ...)": a lesson given outside any journey. */
export const lessonsAloneIn = (log: readonly string[]): B51Child["lessonsAlone"] =>
  log.flatMap((l) => {
    const m = /^day (\d+): lesson (\S+) \(explanation ([12]),/.exec(l);
    return m
      ? [{ day: Number(m[1]), skill: m[2], strategy: m[3] === "1" ? EXPLANATION_A : EXPLANATION_B }]
      : [];
  });

const label = (c: SliceChild, j: SliceJourney) => `${c.name} ${j.skill} (${j.focus})`;
const sameTarget = (a: SliceJourney, b: SliceJourney) => a.skill === b.skill && a.focus === b.focus;
const referred = (c: SliceChild) => c.journeys.filter((j) => j.referredDay !== null);

/**
 * The strategies that genuinely failed in a journey by day `until` (approved criteria, spec
 * 0.9.1, OQ328): delivered WITH the child's participation, in the part of the journey that ended
 * with the request, or with a review that found "not improving". NOT failed: a strategy only offered or read; one that had already led to "can do
 * it alone" earlier in the journey (previously effective, kept). Written apart from the
 * engine's own failedStrategies (b51/delivery.ts), on purpose.
 */
export function genuinelyFailed(j: SliceJourney, until = j.referredDay!): Set<Strategy> {
  const lastAlone = Math.max(-Infinity, ...j.confirmedDays.filter((d) => d <= until));
  const effective = new Set(j.delivered.filter((d) => d.day <= lastAlone).map((d) => d.strategy));
  return new Set(
    j.delivered
      .filter((d) => d.level === "participation" && d.day > lastAlone && d.day <= until)
      .map((d) => d.strategy)
      .filter((s) => !effective.has(s)),
  );
}

/** The day a later "can do it alone" on the target made any new difficulty a new recurrence. */
const recurrenceDay = (c: SliceChild, r: SliceJourney) =>
  Math.min(
    Infinity,
    ...c.journeys
      .filter((j) => sameTarget(j, r) && j.episode > r.episode)
      .flatMap((j) => j.confirmedDays),
  );

/**
 * D3, first half: genuinely failed teaching is never offered or given again on the target, in a
 * later journey or in a lesson outside a journey. `examined` holds only failures that had
 * something later on the target to look at: a failure with nothing after it shows nothing.
 */
export function failedNotRepeated(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  const notObservable: string[] = [];
  for (const { child: c, records, lessonsAlone } of kids)
    for (const r of c.journeys) {
      const failedOn = [r.referredDay, ...(records.get(r.id)?.notImprovingDays ?? [])]
        .filter((d) => d !== null)
        .sort((x, y) => x - y)
        .at(-1);
      if (failedOn === undefined) continue;
      if (r.unreplayed) notObservable.push(`${label(c, r)}: ${r.unreplayed} event(s) not replayed`);
      const failed = genuinelyFailed(r, failedOn);
      if (!failed.size) continue;
      // Doing it alone after the failure, in this journey or a later one, starts afresh.
      const until = Math.min(recurrenceDay(c, r), ...r.confirmedDays.filter((d) => d > failedOn));
      const later = c.journeys.filter((j) => sameTarget(j, r) && j.episode > r.episode);
      const alone = lessonsAlone.filter((l) => l.skill === r.skill && l.day > failedOn);
      if (later.length || alone.length)
        examined.push(
          `${label(c, r)}: failed [${[...failed].join(", ")}] on day ${failedOn}, then ${later.length} journey(s), ${alone.length} lesson(s) alone`,
        );
      for (const j of later)
        for (const d of j.delivered)
          if (failed.has(d.strategy) && d.day < until)
            problems.push(`${label(c, j)}: ${d.strategy} ${d.level} again on day ${d.day}`);
      for (const l of alone)
        if (failed.has(l.strategy) && l.day < until)
          problems.push(`${label(c, r)}: ${l.strategy} in a lesson alone on day ${l.day}`);
    }
  return { problems, examined, notObservable };
}

/**
 * The companion ("no automatic restart"): the same unsuccessful cycle is never run again. A
 * second request on the target, with no "can do it alone" between, needs teaching in between
 * that had not failed before. Who chose the return is NOT OBSERVABLE here (file comment).
 */
export function noRepeatedCycle(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const { child: c } of kids)
    for (const r of referred(c)) {
      const again = referred(c).filter(
        (j) => sameTarget(j, r) && j.episode > r.episode && j.referredDay! < recurrenceDay(c, r),
      );
      // Only a second request can show a repeated cycle: none, and nothing was looked at.
      if (again.length)
        examined.push(`${label(c, r)}: ${again.length} later request(s) on the target`);
      const failed = genuinelyFailed(r);
      for (const j of again)
        if (!j.delivered.some((d) => d.level === "participation" && !failed.has(d.strategy)))
          problems.push(
            `${label(c, j)}: asked for a grown-up again on day ${j.referredDay} with no different teaching since day ${r.referredDay}`,
          );
    }
  return { problems, examined, notObservable: [] };
}

/** What the page says when a request's first mix-up no longer shows (written here on purpose, not
 * read from the app's words: an independent expectation). */
export const REQUEST_CHANGED = "at first it was this";

export type NeedsHelp = { name: string; mixUp: string | null };

/** Who needs a grown-up, from how each made-up child is built (a mix-up nothing in the app fixes:
 * gap null), and the standard's approved list. */
export const needsHelp = (
  personas: readonly { name: string; gap: Readonly<Record<string, unknown>> }[],
  approved: readonly string[],
): NeedsHelp[] => [
  ...personas.flatMap((p) =>
    Object.entries(p.gap)
      .filter(([, fix]) => fix === null)
      .map(([mixUp]) => ({ name: p.name, mixUp })),
  ),
  ...approved.map((name) => ({ name, mixUp: null })),
];

/**
 * Missed requests, found without the Brain's own decisions. A child needed a grown-up when
 *   - the child was built so that the app cannot fix it (`builtToNeedHelp`: with a `mixUp`, the
 *     request must be about that mix-up, or say it is the one that shows now; null: the
 *     standard's own list, any request), or
 *   - the stored answers say so: at least the approved teaching window of learning days
 *     (`window`) on a skill, and fewer than half (`lowShare`) of the latest unhelped answers
 *     (`2 x recent`) right.
 * No recorded request on any journey (or, for the second, on that skill) is a problem.
 */
export function missedRequests(
  kids: readonly B51Child[],
  builtToNeedHelp: readonly NeedsHelp[],
): CheckResult {
  const R = ENGINE_RULES;
  const problems: string[] = [];
  const examined: string[] = [];
  for (const { child: c } of kids) {
    for (const { mixUp } of builtToNeedHelp.filter((x) => x.name === c.name)) {
      examined.push(`${c.name}: built to need a grown-up (${mixUp ?? "any"})`);
      if (!referred(c).some((j) => mixUp === null || requestAbout(c, j) === mixUp))
        problems.push(`${c.name}: no grown-up was called in (${mixUp ?? "any"})`);
    }
    for (const skill of new Set(c.sittings.map((s) => s.skill))) {
      const mine = c.sittings.filter((s) => s.skill === skill && !s.extra);
      const days = new Set(mine.map((s) => s.day)).size;
      const alone = mine
        .flatMap((s) => s.mainDetail)
        .filter((a) => !a.helped)
        .sort((a, b) => a.at - b.at)
        .slice(-2 * R.progress.recent);
      const right = alone.filter((a) => a.right).length;
      const stuck =
        days >= R.window &&
        alone.length === 2 * R.progress.recent &&
        right / alone.length < R.progress.lowShare;
      if (days >= R.window)
        examined.push(
          `${c.name} ${skill}: ${days} days, ${right}/${alone.length} alone at the end`,
        );
      if (stuck && !referred(c).some((j) => j.skill === skill))
        problems.push(`${c.name} ${skill}: ${days} learning days, still stuck, no grown-up asked`);
    }
  }
  return { problems, examined, notObservable: [] };
}

/** Every answer the asking journey held is still there, in the order given. */
export function answersKept(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const { child: c, records } of kids)
    for (const r of referred(c)) {
      const own = records.get(r.id)!;
      if (own.askIds.length) examined.push(`${label(c, r)}: ${own.askIds.length} answers`);
      if (own.askIds.join() !== own.sittingAnswerIds.join())
        problems.push(`${label(c, r)}: the asking journey's stored answers changed or moved`);
    }
  return { problems, examined, notObservable: [] };
}

/**
 * Closure: every OTHER journey on the skill open at a request is closed for it, or marked to
 * close ONLY while a memory check is waiting ("can do it alone" came before the request), and
 * closed once that check was decided. Nothing is added after a closure, no decision is dated
 * after it, and its answers stay.
 */
export function closuresKept(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const { child: c, records } of kids)
    for (const r of referred(c))
      for (const j of c.journeys) {
        const open =
          j.id !== r.id &&
          j.skill === r.skill &&
          c.sittings.some((s) => s.journeyId === j.id && s.startedAt < r.referredAt!) &&
          (j.finishedAt === null || j.finishedAt >= r.referredAt!);
        if (!open) continue;
        const rec = records.get(j.id)!;
        const closed = rec.types.indexOf("closed");
        const marked = rec.types.includes("closing");
        const decidedAfter = rec.decisionDays.some((d) => d > r.referredDay!);
        examined.push(`${label(c, j)}: open at the request on day ${r.referredDay}`);
        if (closed < 0 && !marked)
          problems.push(`${label(c, j)}: open at the request, never closed or marked to close`);
        if (marked && !j.confirmedDays.some((d) => d <= r.referredDay!))
          problems.push(`${label(c, j)}: marked to close with no memory check waiting`);
        if (marked && closed < 0 && decidedAfter)
          problems.push(`${label(c, j)}: its memory check was decided, and it never closed`);
        if (closed >= 0 && closed !== rec.types.length - 1)
          problems.push(`${label(c, j)}: something was stored after it closed`);
        if (closed >= 0 && !marked && decidedAfter)
          problems.push(`${label(c, j)}: a decision dated after it closed`);
        // Its record may stay still while a sitting opens on it: look at the sittings too.
        if (closed >= 0 && !marked)
          for (const s of c.sittings)
            if (s.journeyId === j.id && !s.extra && s.startedAt > r.referredAt!)
              problems.push(`${label(c, j)}: a sitting on day ${s.day}, after it closed`);
        if (rec.askIds.join() !== rec.sittingAnswerIds.join())
          problems.push(`${label(c, j)}: its stored answers changed or moved`);
      }
  return { problems, examined, notObservable: [] };
}

/** Memory checks after a request: only ones already due (approved schedule), with no scene. */
export function memoryChecksValid(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const { child: c } of kids)
    for (const r of referred(c))
      for (const s of c.sittings) {
        if (s.skill !== r.skill || !s.memoryOnly || s.startedAt <= r.referredAt!) continue;
        const j = c.journeys.find((x) => x.id === s.journeyId)!;
        const first = Math.min(Infinity, ...j.confirmedDays);
        examined.push(`${label(c, j)}: memory check on day ${s.day}, alone since day ${first}`);
        if (s.day < first + ENGINE_RULES.laterCheck.afterDays)
          problems.push(`${label(c, j)}: a memory check on day ${s.day}, before it was due`);
        if (s.scene || s.lesson)
          problems.push(`${label(c, j)}: teaching inside a memory check on day ${s.day}`);
      }
  return { problems, examined, notObservable: [] };
}

const kindOfStrategy = (s: Strategy): DeliveredKind | null =>
  s === EXPLANATION_A
    ? "explanation-A"
    : s === EXPLANATION_B
      ? "explanation-B"
      : s === ANOTHER_WAY
        ? "another-way"
        : s.startsWith("earlier-lesson:")
          ? "earlier-lesson"
          : null;

/** D5: the RENDERED box never says there is nothing to do; and the shared rule agrees with it. */
export function renderedReassurance(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const k of kids)
    for (const b of [...k.boxes, ...k.boxesWithoutConsent]) {
      const shown = b.text.includes(NOTHING_TO_DO);
      examined.push(`${k.child.name} ${b.skill}`);
      if (!b.b51) problems.push(`${k.child.name} ${b.skill}: not a v4.3-b51 box`);
      if (shown) problems.push(`${k.child.name} ${b.skill}: the page says "${NOTHING_TO_DO}"`);
      if (shown !== b.ruleSaysNothingToDo)
        problems.push(`${k.child.name} ${b.skill}: the shared rule and the page disagree`);
      const banned = BANNED_PARENT_WORDS.exec(b.text);
      if (banned) problems.push(`${k.child.name} ${b.skill}: the page says "${banned[0]}"`);
    }
  return { problems, examined, notObservable: [] };
}

/** D5: "What Wraggies did" lists exactly the teaching the child took part in, no more, no less. */
export function deliveredNotIntended(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  const w = parentUpdateWords("en");
  for (const k of kids)
    for (const b of k.boxes) {
      const j = k.child.journeys.find((x) => x.id === b.journeyId)!;
      const took = [
        ...new Set(
          j.delivered
            .filter((d) => d.level === "participation")
            .map((d) => kindOfStrategy(d.strategy)),
        ),
      ].filter((x): x is DeliveredKind => x !== null);
      const expected = took.length
        ? took.map((x) => w.did[x](k.child.name))
        : [w.didNothingYet(k.child.name)];
      examined.push(`${label(k.child, j)}: ${took.join(", ") || "nothing yet"}`);
      if (b.did === null) problems.push(`${label(k.child, j)}: no parent update on the page`);
      else if ([...b.did].sort().join("|") !== [...expected].sort().join("|"))
        problems.push(
          `${label(k.child, j)}: the page says "${b.did.join("; ")}", the child took part in "${expected.join("; ")}"`,
        );
    }
  return { problems, examined, notObservable: [] };
}

/** D5: every heads-up is on the page in full while consent stands. */
export function headsUpShown(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const k of kids)
    for (const h of k.headsUps) {
      const box = k.boxes.find((b) => b.journeyId === h.journeyId);
      examined.push(`${k.child.name} ${box?.skill}`);
      for (const x of h.words)
        if (!box?.text.includes(decode(x)))
          problems.push(`${k.child.name} ${box?.skill}: heads-up not shown: "${x}"`);
    }
  return { problems, examined, notObservable: [] };
}

/** D5: with consent withdrawn, no update on any box that had one. */
export function updateNeedsConsent(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const k of kids)
    for (const b of k.boxesWithoutConsent) {
      // Positive control: the update was there before the consent was withdrawn.
      if (k.boxes.find((x) => x.journeyId === b.journeyId)?.did)
        examined.push(`${k.child.name} ${b.skill}`);
      if (b.did) problems.push(`${k.child.name} ${b.skill}: an update after consent was withdrawn`);
    }
  return { problems, examined, notObservable: [] };
}

/** D5: with consent withdrawn, no heads-up on any box that had one. */
export function headsUpNeedsConsent(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const k of kids)
    for (const h of k.headsUps) {
      const b = k.boxesWithoutConsent.find((x) => x.journeyId === h.journeyId);
      if (!b) continue;
      examined.push(`${k.child.name} ${b.skill}`);
      if (h.words.some((x) => b.text.includes(decode(x))))
        problems.push(`${k.child.name} ${b.skill}: a heads-up after consent was withdrawn`);
    }
  return { problems, examined, notObservable: [] };
}

/**
 * Question 300, read from the stored answers alone: how many answers there were since the
 * journey's last explanation, whether its own mix-up shows in the latest of them, and which other
 * mix-up they clearly show, the latest included. Null: no request, no explanation, or a journey about no mix-up.
 */
function sinceLastExplanation(c: SliceChild, j: SliceJourney) {
  const days = j.delivered.filter((d) => d.level === "participation").map((d) => d.day);
  if (j.referredDay === null || !days.length || j.focus === "skill-gap") return null;
  const last = Math.max(...days);
  const recent = ENGINE_RULES.progress.recent;
  const of = (from: number) =>
    c.sittings
      .filter((s) => s.journeyId === j.id && !s.extra && s.day >= from)
      .flatMap((s) => s.mainDetail)
      .filter((a) => !a.transfer);
  const own = (xs: { mixUp: string | null }[]) => xs.filter((a) => a.mixUp === j.focus).length;
  const latest = of(last).slice(-recent);
  const counts = new Map<string, number>();
  for (const a of of(last))
    if (a.mixUp && a.mixUp !== j.focus) counts.set(a.mixUp, (counts.get(a.mixUp) ?? 0) + 1);
  const most = Math.max(0, ...counts.values());
  const top = [...counts].filter(([, n]) => n === most).map(([m]) => m);
  return {
    answers: of(last).length,
    own: own(latest),
    ownLater: own(of(last + 1).slice(-recent)),
    /** The one other mix-up clearly shown (the approved "clear" number). */
    now:
      most >= ENGINE_RULES.laterCheck.clearMixUp &&
      top.length === 1 &&
      latest.some((a) => a.mixUp === top[0])
        ? top[0]
        : null,
  };
}

/** What a request is about: the mix-up it says shows now counts only when the stored answers show
 * it too (review of 78379d6, A3: the app's own word is never enough). */
const requestAbout = (c: SliceChild, j: SliceJourney): string | null =>
  !j.requestMixUp
    ? j.focus
    : j.requestMixUp.now !== null && sinceLastExplanation(c, j)?.now === j.requestMixUp.now
      ? j.requestMixUp.now
      : null;

/** D5: a mix-up is named only on a journey about that mix-up; a skill gap names none. A request
 * names a mix-up as today's only while the child still shows it (question 300). */
export function noUnsupportedDiagnosis(kids: readonly B51Child[]): CheckResult {
  const problems: string[] = [];
  const examined: string[] = [];
  for (const k of kids)
    for (const b of k.boxes) {
      const j = k.child.journeys.find((x) => x.id === b.journeyId)!;
      const text = b.text.toLowerCase();
      const own = k.mixUpWords.find((m) => m.code === j.focus)?.text.toLowerCase();
      const nowCode = j.requestMixUp?.now ?? null;
      if (nowCode && requestAbout(k.child, j) !== nowCode)
        problems.push(`${label(k.child, j)}: the answers do not clearly show ${nowCode}`);
      examined.push(`${label(k.child, j)}`);
      for (const m of k.mixUpWords)
        if (
          m.text.toLowerCase() !== own &&
          m.code !== nowCode &&
          text.includes(m.text.toLowerCase())
        )
          problems.push(`${label(k.child, j)}: the page names ${m.code}`);
      if (own && !text.includes(own))
        problems.push(`${label(k.child, j)}: its own mix-up is not named`);
      const seen = sinceLastExplanation(k.child, j);
      if (seen && seen.answers >= ENGINE_RULES.progress.recent && seen.own === 0) {
        if (!j.requestMixUp)
          problems.push(`${label(k.child, j)}: a request about a mix-up no longer shown`);
        else if (!text.includes(REQUEST_CHANGED))
          problems.push(`${label(k.child, j)}: the page does not say the reason changed`);
      }
      if (seen && seen.ownLater > 0 && j.requestMixUp)
        problems.push(`${label(k.child, j)}: a mix-up still shown is called no longer shown`);
    }
  return { problems, examined, notObservable: [] };
}

/** The checks, in order. `builtToNeedHelp`: needsHelp(PERSONAS, REFERRED). */
export const B51_CHECKS: readonly {
  title: string;
  run: (kids: readonly B51Child[], builtToNeedHelp: readonly NeedsHelp[]) => CheckResult;
}[] = [
  {
    title:
      "D3 (replaces the 14-day rest): teaching that genuinely failed is never offered or given again on the target while the difficulty is open",
    run: failedNotRepeated,
  },
  {
    title: "D3 (replaces no automatic restart): the same unsuccessful cycle is never run again",
    run: noRepeatedCycle,
  },
  {
    title:
      "D3: no child who needed a grown-up is missed (from how the child was built and the answers)",
    run: missedRequests,
  },
  {
    title: "D3: the asking journey keeps every answer, in order",
    run: answersKept,
  },
  {
    title: "D3: other journeys open at a request close, with their answers and decisions kept",
    run: closuresKept,
  },
  {
    title: "D3: a memory check after a request was already due and carries no teaching (OQ323)",
    run: memoryChecksValid,
  },
  {
    title: "D5: the rendered parent box never says there is nothing to do; the shared rule agrees",
    run: renderedReassurance,
  },
  {
    title:
      "D5: the page lists as done exactly the teaching the child took part in, as counted today (OQ343)",
    run: deliveredNotIntended,
  },
  { title: "D5: every heads-up is shown in full", run: headsUpShown },
  {
    title: "D5: after consent is withdrawn the page shows no update",
    run: updateNeedsConsent,
  },
  {
    title: "D5: after consent is withdrawn the page shows no heads-up",
    run: headsUpNeedsConsent,
  },
  {
    title: "D5: a mix-up is named only where it was found; a skill gap names none",
    run: noUnsupportedDiagnosis,
  },
];
