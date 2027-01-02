/**
 * "Which part is confusing?" against the test database: the parts that go along with the worked
 * solution, as the website makes them and as the phone gets them. What must hold: it reads only, every table stays as it was; it is there only once
 * the answer may be seen, for this child, in a round with help; and it says nothing about a
 * question that still comes.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  drafts: true,
  calm: true,
}));
vi.mock("@/db/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  const more = () => ({ allowDraftContent: state.drafts, intelligentHome: state.calm });
  return { ...real, getConfig: () => ({ ...real.getConfig(), ...more() }) };
});
import { POST as helpRoute } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { messagesFor } from "@/i18n";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { stillToCome } from "./own-parts";
import type { LessonPart, Parts } from "./own-solution";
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
/** The worked solution with its parts, as the website's page and actions ask for it. */
const solution = <T extends { correctAnswer: string; workedStep: string; tutor: never }>(
  childId: string,
  at: { sessionId: string; index: number },
  shown: T | unknown,
) => ownQuestionSteps(db, childId, at, shown as T, { drafts: state.drafts, parts: true });
const context = (id: string) => ({ params: Promise.resolve({ sessionId: id }) });
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
/** What the phone gets when it opens the round. */
const opened = async (child: Child, id: string) => {
  const headers = bearer(child.token);
  const res = await viewRoute(new Request("https://example.test", { headers }), context(id));
  return { status: res.status, body: await res.json() };
};
const helpOnPhone = async (child: Child, id: string, body: unknown) => {
  const headers = { "content-type": "application/json", ...bearer(child.token) };
  const init = { method: "POST", headers, body: JSON.stringify(body) };
  return (await helpRoute(new Request("https://example.test", init), context(id))).json();
};
const lessonsIn = (parts: Parts) => parts.items.filter((x): x is LessonPart => "steps" in x);
type PhoneItem = {
  key: string;
  ways: { say: string }[][];
  back: { at: number; steps: unknown[] }[];
};

describe("which part is confusing?", () => {
  it.each([
    [278, "2 × 139", "en", "Which part is confusing?", "Back to 278"],
    [121, "11 × 11", "af", "Watter deel is verwarrend?", "Terug na 121"],
  ] as const)(
    "%i: every part comes with the solution, on website and phone, and nothing is written",
    async (n, answer, language, title, backTo) => {
      const [child] = await family(language);
      const { id, at } = await primeRound(child, n, answer);
      const shown = await giveUp(child, at);
      const before = await everything();
      expect(Object.keys(before).length).toBeGreaterThan(30);
      const own = await solution(child.id, at, shown);
      expect(own.parts).toMatchObject({ title, backTo });
      expect(own.parts!.items.map((x) => x.key)).toEqual([...KEYS, "unsure"]);
      const phone = (await opened(child, id)).body.help.first.lesson;
      expect(phone.parts).toMatchObject({ title, backTo });
      expect(phone.parts.items).toHaveLength(5);
      for (const part of lessonsIn(own.parts!)) {
        const { at: first, bridge } = part.back.steps;
        const { at: second, bridge: other } = part.back.another;
        // The step to go back to is there, in both ways; the last step is about the own number.
        expect([own.tutor![first], own.another![second]]).not.toContain(undefined);
        for (const b of [bridge, other]) expect(plain(b.say)).toContain(String(n));
        const item = phone.parts.items.find((x: PhoneItem) => x.key === part.key) as PhoneItem;
        expect(item.ways.map((w) => w.map((s) => s.say))).toEqual(
          [part.steps, part.another!].map((w) => w.map((s) => s.say)),
        );
        expect(item.back).toMatchObject([
          { at: first, steps: [{ say: bridge.say }, { say: bridge.say }] },
          { at: second, steps: [{ say: other.say }, { say: other.say }] },
        ]);
        // One thing to answer, in the first way only.
        const picks = item.ways.map(
          (w) => w.filter((s) => "act" in s && plain(s.act).includes('"kind":"pick"')).length,
        );
        expect(picks).toEqual([1, 0]);
      }
      expect(await everything()).toEqual(before);
    },
  );

  it("nobody else, not with drafts off, and not with the look that shows no solution", async () => {
    const [child, sibling] = await family("en", 2);
    const [stranger] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    const shown = await giveUp(child, at);
    const before = await everything();
    for (const other of [sibling, stranger]) {
      expect(await solution(other.id, at, shown)).not.toHaveProperty("parts");
      expect((await opened(other, id)).status).toBe(404);
    }
    const phone = async () => (await opened(child, id)).body.help.first.lesson?.parts;
    expect(await phone()).toBeDefined();
    const only = await ownQuestionSteps(db, child.id, at, shown, { drafts: true });
    expect(only.solved).toBe(true);
    expect(only).not.toHaveProperty("parts");
    for (const off of ["drafts", "calm"] as const) {
      state[off] = false;
      try {
        expect(await phone()).toBeUndefined();
        if (off === "drafts")
          expect(await solution(child.id, at, shown)).not.toHaveProperty("parts");
      } finally {
        state[off] = true;
      }
    }
    expect(await everything()).toEqual(before);
  });

  it("only with the solution that is on the screen: not before, and not later", async () => {
    const [child] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    const secret = async () =>
      expect(plain((await opened(child, id)).body)).not.toMatch(/Which part|2 × 139 =/);
    await secret(); // not answered yet
    const wrong = await submitAnswer(db, child.id, { ...at, answer: "0" });
    await secret(); // the same question once more
    // Even when somebody asks for it with the answer in hand: still trying.
    const inHand = { ...(wrong as object), correctAnswer: "2 × 139", workedStep: "x", tutor: null };
    expect(await solution(child.id, at, inHand)).not.toHaveProperty("parts");
    const up = await submitHelp(db, child.id, { ...at, step: "again", answer: "2" });
    if (!up.ok || up.help?.step !== "twin") throw new Error("no second question");
    expect(await solution(child.id, at, up.explained)).toHaveProperty("parts");
    // The second question ends: from then on only that one is explained.
    const last = await submitHelp(db, child.id, { ...at, step: "twin", gaveUp: true });
    if (!last.ok) throw new Error(last.reason);
    const own = await solution(child.id, at, last.explained);
    const n = plain(own.parts!.backTo).match(/\d+/)![0];
    expect(n).not.toBe("278");
    for (const part of lessonsIn(own.parts!))
      expect(plain(part.back.steps.bridge.say)).toContain(n);
    // On to the next question: over.
    await submitAnswer(db, child.id, { sessionId: id, index: 1, answer: "0" });
    expect(await solution(child.id, at, last.explained)).not.toHaveProperty("parts");
  });

  it("not after a right answer, alone or after help, and not in a round without hints", async () => {
    const [child] = await family();
    const first = await primeRound(child, 278, "2 × 139");
    const right = await submitAnswer(db, child.id, { ...first.at, answer: "1" });
    if (!right.ok || !right.correct) throw new Error("not right");
    const own = await solution(child.id, first.at, right);
    expect(own.solved).toBe(true);
    expect(own).not.toHaveProperty("parts");

    const helped = await primeRound(child, 278, "2 × 139");
    await submitAnswer(db, child.id, { ...helped.at, answer: "0" });
    const got = await submitHelp(db, child.id, { ...helped.at, step: "again", answer: "1" });
    if (!got.ok || got.outcome !== "got_it") throw new Error("not right after help");
    expect(await solution(child.id, helped.at, got.explained)).not.toHaveProperty("parts");

    for (const change of ["noHints", "checkup"] as const) {
      const { id, at } = await primeRound(child, 278, "2 × 139");
      const shown = await giveUp(child, at);
      expect(await solution(child.id, at, shown)).toHaveProperty("parts");
      const plan = await planOf(id);
      if (change === "noHints") await savePlan(id, { ...plan, noHints: true });
      else await db.practiceSession.update({ where: { id }, data: { kind: "checkup" } });
      expect(await solution(child.id, at, shown)).not.toHaveProperty("parts");
      expect(plain((await opened(child, id)).body)).not.toContain("Which part");
    }
  });

  it("real rounds: no part works out a number that still comes, nor says which ones those are", async () => {
    const [child] = await family();
    const missing: Record<string, number> = {};
    const faults: string[] = [];
    let seed = 1;
    for (let r = 0; r < 40; r++) {
      const [n, answer] = [
        [278, "2 × 139"],
        [121, "11 × 11"],
        [42, "2 × 3 × 7"],
        [36, "2 × 2 × 3 × 3"],
      ][r % 4] as [number, string];
      const round = await primeRound(child, n, answer, seed);
      seed = round.seed + 1;
      const shown = await giveUp(child, round.at);
      const plan = await planOf(round.id);
      expect(plan.pending?.twin?.prompt).toBeTruthy();
      const waiting = stillToCome(plan, 0);
      expect(waiting).toEqual(expect.arrayContaining(numbersIn(plan.pending!.twin!.prompt!)));
      const { parts } = await solution(child.id, round.at, shown);
      expect(Object.keys(parts!).sort()).toEqual(["backTo", "items", "title"]);
      for (const key of KEYS) {
        const x = lessonsIn(parts!).find((p) => p.key === key);
        if (!x) {
          missing[key] = (missing[key] ?? 0) + 1;
          continue;
        }
        expect(Object.keys(x).sort()).toEqual([
          "another",
          "back",
          "key",
          "label",
          "prompt",
          "steps",
        ]);
        // What the lesson is about, and every sum it works out. The last step is the own question's.
        const says = [...x.steps, ...x.another!].map((s) => plain(s.say));
        const made = says.flatMap((t) => [
          ...[...t.matchAll(/= (\d+)(?! [×+−÷])/g)].map((y) => Number(y[1])),
          ...[...t.matchAll(/(?<![×+−] )\b(\d+) [=÷]/g)].map((y) => Number(y[1])),
        ]);
        const bad = [...numbersIn(x.prompt), ...made].filter((k) => waiting.includes(k));
        if (bad.length) faults.push(`${n} ${key}: ${bad}`);
      }
    }
    expect(faults).toEqual([]);
    // A round with very many numbers can leave no room for a lesson: then that part is not offered.
    const { prime = 0, ...rest } = missing;
    expect(rest).toEqual({});
    expect(prime).toBeLessThanOrEqual(4);
  });

  it("the phone's help reply carries the parts once: with the solution that it shows", async () => {
    const [child] = await family();
    const { id, at } = await primeRound(child, 278, "2 × 139");
    await submitAnswer(db, child.id, { ...at, answer: "0" });
    const up = await helpOnPhone(child, id, { index: 0, step: "again", gaveUp: true });
    expect(up.help.first.lesson.parts.items).toHaveLength(5);
    expect(up.explained.lesson.solved).toBe(true);
    expect(up.explained.lesson).not.toHaveProperty("parts");
    const over = await helpOnPhone(child, id, { index: 0, step: "twin", gaveUp: true });
    expect(over.help).toBeNull();
    expect(over.explained.lesson.parts.items.at(-1).key).toBe("unsure");
  });
});
