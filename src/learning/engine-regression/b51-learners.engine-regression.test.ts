/**
 * A-B51-4 (founder, 25 December 2026; FD-0086): the different kinds of SIMULATED child the Brain
 * must answer differently, under "v4.3-b51" (off by default, never real children). Each child
 * follows what the tutor names each day, through the same server functions the routes call, and
 * answers from its own rule (below), never from what the Brain is expected to do. Drafts off.
 *
 * What is asserted is what the app stored and the parent box as rendered. It shows that the
 * software follows the approved behaviour for these made-up children. It is NOT evidence that
 * the app helps real children learn, and the children's rules are invented, not measured.
 *
 * B51_LEARNERS_OUT=<file prefix> also writes each child's story.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyBox } from "@/app/account/children/[childId]/learning/JourneyBox";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { createChild } from "@/lib/learners";
import { giveAccountConsent } from "@/lib/consent";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { parentJourneyBoxes } from "@/learning/engine/parent-boxes";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { tutorNextStep } from "@/learning/tutor";
import { syntheticChildren, type Child } from "../../../scripts/test-environment/synthetic-child";
import {
  KINDS,
  MIX,
  SKILL,
  type Kind,
  type Met,
} from "../../../scripts/test-environment/simulated-learners";
import { repeatable, stableOrder } from "./__fixtures__/repeatable";
import { decode } from "./b51-d3-d5";
import { deliveredOf } from "./b51-slice1";
import { EXPLANATION_A, EXPLANATION_B, NOTHING_TO_DO, type Delivery } from "./b51-slice1-checks";
import { B51_LINES, ENGINE_VERSIONS, SEEDS } from "./standard";

const START = new Date("2027-03-01T07:00:00Z");
const SEED = Number(process.env.B51_DEMO_SEED ?? SEEDS[0]);
const DAYS = 60;
const dayOf = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;

type Got = {
  day: number;
  right: boolean;
  mixUp: string | null;
  purpose: string;
  helped: boolean;
};
type JourneyStory = {
  mixUp: string | null;
  skill: string;
  basis: string;
  decisions: { kind: string; day: number; note: string | null }[];
  delivered: Delivery[];
  answers: Got[];
  requestDay: number | null;
};
type Story = {
  log: string[];
  journeys: JourneyStory[];
  pages: { day: number; text: string }[];
  stops: { day: number; ok: boolean; eventsBefore: number; eventsAfter: number; xp: number }[];
};

const ONLY = process.env.B51_LEARNERS?.split(",");

describe.each(
  B51_LINES.flatMap((line) =>
    KINDS.filter((k) => !ONLY || ONLY.includes(k.name)).map((kind) => ({
      line,
      kind,
      name: kind.name,
      about: kind.about,
    })),
  ),
)("A-B51-4 SIMULATED child $name, $line: $about", ({ line, kind }) => {
  const raw = testDb();
  const JOINED = line === "v4.3-b51-joined";
  let story: Story;

  beforeAll(async () => {
    const env = ENGINE_VERSIONS.find((e) => e.version === line)!.env;
    Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
    resetConfigForTests();
    const restore = repeatable(SEED);
    try {
      story = await live(raw, kind, restore.restart);
    } finally {
      restore();
    }
    if (process.env.B51_LEARNERS_OUT)
      writeFileSync(
        `${process.env.B51_LEARNERS_OUT}-${line}-${kind.name}.json`,
        JSON.stringify(story, null, 1),
      );
  }, 1_200_000);

  afterAll(async () => {
    for (const k of Object.keys(ENGINE_VERSIONS[0].env)) delete process.env[k];
    resetConfigForTests();
    await raw.$disconnect();
  });

  const main = () => story.journeys.filter((j) => j.skill === SKILL);
  const kinds = () => main().flatMap((j) => j.decisions.map((d) => d.kind));
  const day = (k: string) =>
    Math.min(...main().flatMap((j) => j.decisions.filter((d) => d.kind === k).map((d) => d.day)));
  const took = (s: string) =>
    Math.min(
      ...main().flatMap((j) =>
        j.delivered
          .filter((d) => d.strategy === s && d.level === "participation")
          .map((d) => d.day),
      ),
    );
  const requests = () => main().flatMap((j) => (j.requestDay === null ? [] : [j.requestDay]));

  it("has a journey on the skill, about what its own answers showed", () => {
    // Lerato's check-ups point at the earlier skill, so the ordinary lesson route teaches it
    // and no journey on this skill is needed: her own test below reads that route.
    if (kind.name === "Lerato") return expect(requests()).toEqual([]);
    expect(main().length).toBeGreaterThan(0);
    expect(main()[0].mixUp).toBe(MIX);
  });

  it("'can do it alone' always rests on enough right answers without help, on two days or more", () => {
    for (const j of main())
      for (const d of j.decisions.filter((x) => x.kind === "independent_confirmed")) {
        const right = j.answers.filter(
          (a) => a.purpose === "check" && a.day <= d.day && a.right && !a.helped,
        );
        expect(right.length).toBeGreaterThanOrEqual(5);
        expect(new Set(right.map((a) => a.day)).size).toBeGreaterThanOrEqual(2);
      }
  });

  it("no grown-up is asked for on the day an explanation was given", () => {
    for (const j of main())
      if (j.requestDay !== null)
        expect(j.delivered.filter((d) => d.day === j.requestDay)).toEqual([]);
  });

  it("the parent page never says there is nothing to do", () => {
    if (main().length) expect(story.pages.length).toBeGreaterThan(0);
    for (const p of story.pages) expect(p.text).not.toContain(NOTHING_TO_DO);
  });

  const learns = () => {
    expect(day("independent_confirmed")).toBeLessThan(Infinity);
    expect(requests()).toEqual([]);
  };
  const own: Record<string, () => void> = {
    Zinzi: () => {
      expect(took(EXPLANATION_B)).toBeGreaterThan(took(EXPLANATION_A));
      expect(day("independent_confirmed")).toBeGreaterThan(took(EXPLANATION_B));
      expect(kinds()).toContain("remembered");
      learns();
    },
    Bongi: () => {
      learns();
      // Real improvement was there and the teaching went on: mixed answers, then right alone.
      const own = main()[0].answers;
      expect(own.some((a) => a.right) && own.some((a) => !a.right)).toBe(true);
    },
    Marike: () => {
      expect(took(EXPLANATION_A)).toBeLessThan(Infinity);
      expect(took(EXPLANATION_B)).toBeLessThan(Infinity);
      expect(requests().length).toBe(1);
      expect(requests()[0]).toBeGreaterThan(took(EXPLANATION_B));
      expect(kinds()).not.toContain("independent_confirmed");
      expect(kinds()).not.toContain("remembered");
    },
    Lerato: () => {
      const at = (re: RegExp) => story.log.findIndex((l) => re.test(l));
      const full = (skill: string) =>
        story.log.findIndex((l) => {
          const m = new RegExp(`independent ${skill} (\\d+)/(\\d+)`).exec(l);
          return !!m && m[1] === m[2];
        });
      // Taught the later skill first and not yet right; then the earlier idea is looked for,
      // taught, and checked alone; only then is the later skill right alone.
      expect(at(/look_back .*FR6-EQUIV/)).toBeGreaterThanOrEqual(0);
      const taught = at(/lesson FR6-EQUIV/);
      expect(taught).toBeGreaterThan(at(/look_back .*FR6-EQUIV/));
      expect(full("FR6-EQUIV")).toBeGreaterThan(taught);
      expect(full(SKILL)).toBeGreaterThan(full("FR6-EQUIV"));
    },
    Fikile: () => {
      // The consolidated line also counts practice outside the journey, so it may say "not alone,
      // while practising" where the slice says "forgotten". What the child gets is the same.
      const lost = Math.min(
        day("forgotten"),
        day(JOINED ? "not_shown_while_practising" : "forgotten"),
      );
      expect(day("independent_confirmed")).toBeLessThan(lost);
      // Time without practice, not the mix-up: the Brain must not call it the mix-up again.
      const notes = main().flatMap((j) => j.decisions.map((d) => d.note ?? ""));
      expect(notes.filter((n) => /mix-up showed again/.test(n))).toEqual([]);
      expect(day("retaught") - lost).toBeLessThanOrEqual(1); // taught again at the next visit
      const again = main().flatMap((j) =>
        j.decisions.filter(
          (d) => d.day > lost && ["independent_confirmed", "remembered"].includes(d.kind),
        ),
      );
      expect(again.length).toBeGreaterThan(0);
      expect(requests()).toEqual([]);
    },
    Hanna: () => {
      const own = main().flatMap((j) => j.answers);
      expect(own.some((a) => a.right && a.helped)).toBe(true);
      for (const k of ["independent_confirmed", "remembered", "alone_while_practising"])
        expect(kinds()).not.toContain(k);
      // Not left alone with it for the whole two months.
      expect(requests().length + kinds().filter((k) => k === "not_yet_confirmed").length).toBe(
        Math.max(1, requests().length + kinds().filter((k) => k === "not_yet_confirmed").length),
      );
    },
    Sam: () => {
      expect(story.stops.length).toBe(2);
      for (const s of story.stops) {
        expect(s.ok).toBe(true);
        expect(s.eventsAfter).toBe(s.eventsBefore);
        expect(s.xp).toBe(0);
        // Nothing more of that skill's teaching or practice that day.
        expect(
          story.log.filter((l) =>
            new RegExp(`^day ${s.day}: (teaching|practice).*${SKILL}`).test(l),
          ),
        ).toEqual([]);
        // And it is offered again later: stopping is not a failure, and not the end.
        expect(main()[0].answers.some((a) => a.day > s.day)).toBe(true);
      }
      learns();
    },
    Rudi: () => {
      const first = day("independent_confirmed");
      expect(first).toBeLessThan(Infinity);
      const back = main().flatMap((j) =>
        j.answers.filter((a) => a.day > first && a.mixUp === MIX && a.purpose === "later-check"),
      );
      expect(back.length).toBeGreaterThan(0);
      // The explanation that helped before comes back once (founder, D3: a previously effective
      // strategy is preserved). When the mix-up stays, the other explanation follows its fair
      // try: 4 answers alone on 2 days (afterExplain), never the first one a third time.
      const again = main().flatMap((j) =>
        j.delivered.filter((d) => d.strategy === EXPLANATION_A && d.day > back[0].day),
      );
      expect(again.length).toBe(1);
      expect(took(EXPLANATION_B)).toBeGreaterThan(again[0].day);
      expect(took(EXPLANATION_B) - again[0].day).toBeLessThanOrEqual(4);
      expect(kinds()).toContain("switched_method");
      // Rudi keeps practising between the checks: only the consolidated line sees it, and says so.
      expect(kinds()).toContain(JOINED ? "alone_while_practising" : "remembered");
      expect(requests()).toEqual([]);
    },
  };
  it(`the Brain answers this child's own evidence: ${kind.about}`, () => own[kind.name]());
});

async function live(raw: ReturnType<typeof testDb>, kind: Kind, restart: () => void) {
  const db = stableOrder(raw, "asc");
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
  });
  restart();
  const parent = await db.user.create({
    data: { email: "simulated-learner@example.com", emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: kind.name,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    orderBy: { createdAt: "desc" },
  });
  await setClassTopic(db, child.id, skill.topicId, { gradeNumber: 6, allowDraftContent: false });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const met: Met = { a: null, b: null, taught: 0, practised: 0, last: 0, lost: null };
  const c: Child = {
    name: kind.name,
    ...kind.profile(met),
    learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
    parentId: parent.id,
  };
  const story: Story = { log: [], journeys: [], pages: [], stops: [] };
  const { act, day, opts } = syntheticChildren(db, START, { allowDraftContent: false });
  const journeyRows = () =>
    raw.skillJourney.findMany({
      where: { learnerProfileId: child.id },
      orderBy: [{ startedOn: "asc" }, { createdAt: "asc" }],
      include: { decisions: { orderBy: { seq: "asc" } }, skill: { select: { code: true } } },
    });
  for (let d = 0; d < DAYS; d++) {
    let stopped = false;
    for (let k = 0; k < 3; k++) {
      const now = day(d, k);
      const step = await tutorNextStep(db, learner, opts(now));
      if (kind.stopsOn?.includes(d + 1) && !stopped && step.kind === "journey") {
        stopped = true;
        const s = await startSkillSitting(db, learner, step.skillId, now);
        if (!s.ok) throw new Error("the sitting to stop did not start");
        const events = async () =>
          (await journeyRows()).reduce((n, j) => n + (j.events as unknown[]).length, 0);
        const before = await events();
        const r = await stopJourneySitting(db, learner.id, s.sessionId, now);
        story.stops.push({
          day: d + 1,
          ok: r.ok,
          eventsBefore: before,
          eventsAfter: await events(),
          xp: await raw.xpLedger.count({ where: { practiceSessionId: s.sessionId } }),
        });
        story.log.push(`day ${d + 1}: the child chose to stop`);
        continue;
      }
      const line = await act(c, step, now);
      if (line === null) break;
      story.log.push(`day ${d + 1}: ${line}`);
      // The child's rule changes only once teaching really reached the child.
      for (const j of (await journeyRows()).filter((x) => x.skill.code === SKILL))
        for (const x of (await deliveredOf(raw, j)).delivered) {
          if (x.level === "offered") continue;
          met.taught = Math.max(met.taught, x.day);
          if (x.strategy === EXPLANATION_A) met.a ??= x.day;
          if (x.strategy === EXPLANATION_B) met.b ??= x.day;
        }
    }
    const { boxesOf } = await parentJourneyBoxes(
      db,
      parent.id,
      child.id,
      kind.name,
      todayInSA(day(d, 3)),
      { teachingEngine: true },
    );
    for (const b of boxesOf(SKILL, skill.name)) {
      const text = decode(renderToStaticMarkup(createElement(JourneyBox, b)));
      if (story.pages.at(-1)?.text !== text) story.pages.push({ day: d + 1, text });
    }
  }
  for (const row of await journeyRows()) {
    const got = await deliveredOf(raw, row);
    expect(got.unreplayed).toBe(0);
    const attempts = await raw.attempt.findMany({
      where: { learnerProfileId: child.id, skillJourneyId: row.id },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      include: { practiceSession: { select: { plan: true } } },
    });
    const asked = row.decisions.some((x) => x.kind === "parent_suggested") ? row.finishedAt : null;
    story.journeys.push({
      mixUp: row.mixUp,
      skill: row.skill.code,
      basis: row.basis,
      decisions: row.decisions.map((x) => ({
        kind: x.kind,
        day: dayOf(x.decidedOn),
        note: x.note,
      })),
      delivered: got.delivered,
      requestDay: asked ? dayOf(asked) : null,
      answers: attempts.map((a) => {
        const plan = a.practiceSession.plan as {
          items: { purpose: string; hintBefore?: boolean; exampleShown?: boolean }[];
        };
        const item = plan.items[a.questionIndex];
        return {
          day: dayOf(a.answeredAt),
          right: a.isCorrect,
          mixUp: a.misconceptionCode,
          purpose: item.purpose,
          helped: a.hintShown || a.exampleShown || !!item.hintBefore || !!item.exampleShown,
        };
      }),
    });
  }
  return story;
}
