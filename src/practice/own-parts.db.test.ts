/**
 * "Which part is confusing?" against the test database, through the phone's route and the website's
 * own functions. What must hold: it reads only, every table stays as it was; it is there only once
 * the answer may be seen, for this child, in a round with help; and it says nothing about a
 * question that still comes.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  drafts: true,
  learner: {} as unknown,
}));
vi.mock("@/db/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return { ...real, getConfig: () => ({ ...real.getConfig(), allowDraftContent: state.drafts }) };
});
// The website's own door; who is signed in is checked there and tested with it.
vi.mock("@/lib/child-session", () => ({ requireChild: async () => ({ learner: state.learner }) }));

import { partAction } from "@/app/kids/practice/actions";
import { POST as helpRoute } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { POST as partRoute } from "@/app/api/mobile/v1/practice/[sessionId]/part/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { partLesson, stillToCome } from "./own-parts";
import { helpFairly } from "./fair-twin";
import { numbersIn } from "./how-to/kit";
import { seededRng } from "./numbers";
import { startPractice, submitAnswer, submitHelp } from "./session";
import { ownQuestionSteps } from "./show-me-how";

const db = testDb();
state.db = db;
const KEYS = ["prime", "factors", "divide", "stop"] as const;
const plain = (x: unknown) => JSON.stringify(x).replace(/\u00a0/g, " ");

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 300_000);
afterAll(() => db.$disconnect());

type Item = { templateKey?: string; level?: number; variants?: Record<string, unknown>[] };
type Plan = Parameters<typeof stillToCome>[0] & { items: Item[]; noHints?: boolean };
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as Plan;
const savePlan = (id: string, plan: Plan) =>
  db.practiceSession.update({
    where: { id },
    data: { plan: plan as unknown as Prisma.InputJsonValue },
  });

let made = 0;
async function family(language: "en" | "af" = "en", children = 1) {
  const parent = await db.user.create({
    data: { email: `own-parts-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const { token: device } = await createFamilyDevice(db, parent.id);
  const out = [];
  for (let i = 0; i < children; i++) {
    const child = await createChild(db, parent.id, {
      nickname: ["Lindi", "Sam"][i],
      gradeNumber: 7,
      avatarKey: "lion",
      language,
      homeLanguage: language,
      pin: "1234",
      consent: true,
    });
    const login = await childLogin(db, device, child.id, "1234");
    if (!login.ok) throw new Error("login failed");
    out.push({ id: child.id, language, gradeNumber: 7, token: login.sessionToken });
  }
  return out;
}
type Child = Awaited<ReturnType<typeof family>>[number];

/** A round as the app makes it, whose first question asks for the prime factors of `n`. */
async function primeRound(child: Child, n: number, answer: string, seed = 1) {
  const questions = await db.question.findMany({
    where: { templateKey: "prime-factors", objective: { topic: { grade: { number: 7 } } } },
    select: { objective: { select: { topicId: true } } },
  });
  for (; seed < 900; seed++) {
    const topicId = questions[seed % questions.length].objective.topicId;
    const id = (await startPractice(db, child, topicId, {
      allowDraftContent: true,
      rng: seededRng(seed),
    }))!;
    const plan = await planOf(id);
    if (plan.items[0].templateKey === "prime-factors" && !plan.noHints) {
      const m = messagesFor(child.language);
      for (const v of plan.items[0].variants!)
        Object.assign(v, {
          prompt: m.mq.primeFactorsOf(String(n)),
          answer,
          choices: [`${answer} × 2`, answer, `1 × ${n}`],
          workedStep: m.mq.primeFactorsStep(String(n), answer),
        });
      await savePlan(id, plan);
      return { id, seed, at: { sessionId: id, index: 0 } };
    }
    await db.practiceSession.delete({ where: { id } });
  }
  throw new Error("No such round");
}
async function giveUp(child: Child, at: { sessionId: string; index: number }) {
  const wrong = await submitAnswer(db, child.id, { ...at, answer: "0" });
  if (!wrong.ok) throw new Error(wrong.reason);
  const up = await helpFairly(
    db,
    child.id,
    { ...at, step: "again", gaveUp: true },
    { drafts: true, rng: seededRng(at.index + 1) },
  );
  if (!up.ok) throw new Error(up.reason);
  return up.explained;
}
/** Every row of every table, so that nothing at all can be written without being seen here. */
async function everything() {
  const tables = await db.$queryRaw<{ s: string; t: string }[]>`
    SELECT table_schema s, table_name t FROM information_schema.tables
    WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema')
    ORDER BY 1, 2`;
  const out: Record<string, string> = {};
  for (const { s, t } of tables) {
    const [row] = await db.$queryRawUnsafe<{ n: string }[]>(
      `SELECT count(*) || ' ' || coalesce(md5(string_agg(md5(x::text), '' ORDER BY md5(x::text))), '') n FROM "${s}"."${t}" x`,
    );
    out[`${s}.${t}`] = row.n;
  }
  return out;
}
const ask = (token: string | null, id: string, body: unknown) =>
  partRoute(
    new Request("https://example.test", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token && { authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ sessionId: id }) },
  );

describe("which part is confusing?", () => {
  it.each([
    [278, "2 × 139", "en", "Which part is confusing?", "Back to 278"],
    [121, "11 × 11", "af", "Watter deel is verwarrend?", "Terug na 121"],
  ] as const)(
    "%i: the choices come with the solution, one lesson on a tap, and nothing is written",
    async (n, answer, language, title, backTo) => {
      const [child] = await family(language);
      const { id, at } = await primeRound(child, n, answer);
      state.learner = child;
      const shown = await giveUp(child, at);
      const before = await everything();
      expect(Object.keys(before).length).toBeGreaterThan(30);
      const own = await ownQuestionSteps(db, child.id, at, shown, { drafts: true });
      expect(own.parts).toMatchObject({ title, backTo });
      expect(own.parts!.items.map((x) => x.key)).toEqual([...KEYS, "unsure"]);
      // Labels only: no lesson goes along before it is asked for.
      expect(JSON.stringify(own.parts).length).toBeLessThan(400);
      for (const second of [false, true])
        for (const part of KEYS) {
          const res = await ask(child.token, id, { index: 0, part, second });
          expect(res.status).toBe(200);
          const { lesson, at: to, version, ...rest } = await res.json();
          expect({ version, rest }).toEqual({ version: 1, rest: {} });
          const label = own.parts!.items.find((x) => x.key === part)!.label;
          expect(lesson).toMatchObject({ heading: label, yours: false, words: { done: backTo } });
          // One thing to answer, in the first way only; the bridge last in both.
          const picks = lesson.ways.map(
            (w: { act?: { kind: string } }[]) => w.filter((s) => s.act?.kind === "pick").length,
          );
          expect(picks).toEqual([1, 0]);
          const way = second ? own.another! : own.tutor!;
          expect(way[to]).toBeDefined();
          for (const w of lesson.ways) expect(plain(w.at(-1).say)).toContain(String(n));
          // The website gets the same lesson and the same way back.
          const web = (await partAction({ ...at, part, second }))!;
          expect(web).toMatchObject({ heading: label, prompt: lesson.prompt, at: to, backTo });
          expect(web.steps.map((s) => s.say)).toEqual(
            lesson.ways[0].map((s: { say: string }) => s.say),
          );
        }
      expect((await ask(child.token, id, { index: 0, part: "unsure" })).status).toBe(400);
      expect(await everything()).toEqual(before);
    },
  );

  it("nobody else, and not with drafts off: nothing at all", async () => {
    const [child, sibling] = await family("en", 2);
    const [stranger] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    const shown = await giveUp(child, at);
    const before = await everything();
    const body = { index: 0, part: "stop" };
    for (const other of [sibling, stranger]) {
      const res = await ask(other.token, id, body);
      expect([res.status, await res.json()]).toEqual([404, { error: "not_available" }]);
      state.learner = other;
      expect(await partAction({ ...at, part: "stop", second: false })).toBeNull();
      const own = await ownQuestionSteps(db, other.id, at, shown, { drafts: true });
      expect(own).not.toHaveProperty("parts");
    }
    expect((await ask(null, id, body)).status).toBe(401);
    for (const wrong of [
      { index: 0 },
      { ...body, part: "x" },
      { ...body, n: 1 },
      { ...body, index: -1 },
    ])
      expect((await ask(child.token, id, wrong)).status).toBe(400);
    expect((await ask(child.token, "x", body)).status).toBe(404);
    for (const index of [1, 100])
      expect((await ask(child.token, id, { ...body, index })).status).toBe(404);
    state.drafts = false;
    try {
      expect((await ask(child.token, id, body)).status).toBe(404);
    } finally {
      state.drafts = true;
    }
    expect((await ask(child.token, id, body)).status).toBe(200);
    expect(await everything()).toEqual(before);
  });

  it("only while the worked solution is on the screen: not before, not after a right answer, not later", async () => {
    const [child] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    const status = async (index = 0) =>
      (await ask(child.token, id, { index, part: "stop" })).status;
    expect(await status()).toBe(404); // not answered yet
    await submitAnswer(db, child.id, { ...at, answer: "0" });
    expect(await status()).toBe(404); // the same question once more: the answer is a secret
    const up = await submitHelp(db, child.id, { ...at, step: "again", answer: "2" });
    if (!up.ok || up.help?.step !== "twin") throw new Error("no second question");
    expect(await status()).toBe(200);
    // The second question ends: from then on only that one is explained.
    const last = await submitHelp(db, child.id, { ...at, step: "twin", gaveUp: true });
    if (!last.ok) throw new Error(last.reason);
    const own = await ownQuestionSteps(db, child.id, at, last.explained, { drafts: true });
    const n = plain(own.parts!.backTo).match(/\d+/)![0];
    expect(n).not.toBe("278");
    const res = await ask(child.token, id, { index: 0, part: "stop" });
    expect(plain((await res.json()).lesson.ways[0].at(-1).say)).toContain(n);
    // On to the next question: over.
    await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: "0" });
    expect(await status()).toBe(404);
  });

  it("not after a right answer, alone or after help, and not in a round without hints", async () => {
    const [child] = await family();
    const body = { index: 0, part: "stop" };
    const first = await primeRound(child, 278, "2 × 139");
    const right = await submitAnswer(db, child.id, { ...first.at, answer: "1" });
    if (!right.ok || !right.correct) throw new Error("not right");
    const own = await ownQuestionSteps(db, child.id, first.at, right, { drafts: true });
    expect(own.solved).toBe(true);
    expect(own).not.toHaveProperty("parts");
    expect((await ask(child.token, first.id, body)).status).toBe(404);

    const helped = await primeRound(child, 278, "2 × 139");
    await submitAnswer(db, child.id, { ...helped.at, answer: "0" });
    const got = await submitHelp(db, child.id, { ...helped.at, step: "again", answer: "1" });
    expect(got).toMatchObject({ ok: true, outcome: "got_it" });
    expect((await ask(child.token, helped.id, body)).status).toBe(404);

    for (const change of ["noHints", "checkup"] as const) {
      const { id, at } = await primeRound(child, 278, "2 × 139");
      await giveUp(child, at);
      expect((await ask(child.token, id, body)).status).toBe(200);
      const plan = await planOf(id);
      expect(plan.pending?.step).toBe("twin");
      if (change === "noHints") await savePlan(id, { ...plan, noHints: true });
      else await db.practiceSession.update({ where: { id }, data: { kind: "checkup" } });
      expect((await ask(child.token, id, body)).status).toBe(404);
    }
  });

  it("real rounds: no lesson works out a number that still comes, nor says which ones those are", async () => {
    const [child] = await family();
    const missing: Record<string, number> = {};
    const faults: string[] = [];
    let seed = 1;
    const rounds = 40;
    for (let r = 0; r < rounds; r++) {
      const round = await primeRound(child, [278, 121, 42, 36][r % 4], "2 × 139", seed);
      seed = round.seed + 1;
      const plan0 = await planOf(round.id);
      const [n, answer] = [
        [278, "2 × 139"],
        [121, "11 × 11"],
        [42, "2 × 3 × 7"],
        [36, "2 × 2 × 3 × 3"],
      ][r % 4] as [number, string];
      for (const v of plan0.items[0].variants!)
        Object.assign(v, { answer, choices: ["1", answer, `1 × ${n}`] });
      await savePlan(round.id, plan0);
      await giveUp(child, round.at);
      const plan = await planOf(round.id);
      expect(plan.pending?.twin?.prompt).toBeTruthy();
      const waiting = stillToCome(plan, 0);
      expect(waiting).toEqual(expect.arrayContaining(numbersIn(plan.pending!.twin!.prompt!)));
      for (const part of KEYS) {
        const x = await partLesson(
          db,
          child.id,
          round.at,
          { part, second: false },
          { drafts: true },
        );
        if (!x) {
          missing[part] = (missing[part] ?? 0) + 1;
          continue;
        }
        const about = numbersIn(x.prompt).filter((k) => waiting.includes(k));
        if (about.length) faults.push(`${n} ${part}: about ${about}`);
        expect(Object.keys(x).sort()).toEqual(
          ["another", "at", "backTo", "grade", "heading", "prompt", "steps", "wayFrom"].sort(),
        );
      }
    }
    expect(faults).toEqual([]);
    // A round with very many numbers can leave no room for a lesson: then that part is not offered.
    const { prime = 0, ...rest } = missing;
    expect(rest).toEqual({});
    expect(prime).toBeLessThanOrEqual(4);
  });

  it("the help reply carries the choices for the phone, and no lesson", async () => {
    const [child] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    await submitAnswer(db, child.id, { ...at, answer: "0" });
    const res = await helpRoute(
      new Request("https://example.test", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${child.token}` },
        body: JSON.stringify({ index: 0, step: "again", gaveUp: true }),
      }),
      { params: Promise.resolve({ sessionId: id }) },
    );
    const { explained, help } = await res.json();
    expect(explained.lesson.parts.items).toHaveLength(5);
    expect(help.first.lesson.parts).toEqual(explained.lesson.parts);
  });
});
