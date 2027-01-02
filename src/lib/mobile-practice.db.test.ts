/**
 * The phone's practice routes, end to end through the real route handlers with real phone
 * sessions (device linked, child signed in with a PIN). They must give the phone the website's
 * own practice: the same marking, help ladder, tutor, independent/supported evidence, mastery
 * and XP, with no answer sent before the child has finished with a question, and no progress or
 * XP recorded twice when a phone sends the same request again after a lost connection.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, production: false, drafts: true }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      isProduction: state.production,
      allowDraftContent: state.drafts,
    }),
  };
});

import { POST as startRoute } from "@/app/api/mobile/v1/practice/route";
import { POST as quickRoute } from "@/app/api/mobile/v1/practice/quick/route";
import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as answerRoute } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as helpRoute } from "@/app/api/mobile/v1/practice/[sessionId]/help/route";
import { POST as exampleRoute } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { howToEn } from "@/i18n/how-to-en";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { childProgress, familyOverview } from "@/dashboard/dashboard";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import { numbersIn } from "@/practice/how-to/kit";
import { leakOf } from "@/practice/picture-leaks";
import { scriptedAnswer, scriptedHelpAnswer, SESSION_LENGTH } from "@/practice/session";
import { givesAway } from "@/practice/why/gives-away";

const db = testDb();
state.db = db;

let multiplicationId = "";
let nstTopicId = "";
let made = 0;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db); // imports data/questions too
  multiplicationId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })).id;
  // A Grade 6 Natural Sciences topic with hand-written tap questions.
  const nst = await db.question.findFirstOrThrow({
    where: {
      source: "authored",
      authoredKey: { not: null },
      objective: { topic: { code: { startsWith: "NST-G6-" } } },
    },
    select: { objective: { select: { topicId: true } } },
  });
  nstTopicId = nst.objective.topicId;
}, 300_000);

afterAll(async () => {
  await db.$disconnect();
});

async function phoneChild(grade: number) {
  const parent = await db.user.create({
    data: { email: `mobile-practice-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: grade,
    avatarKey: "lion",
    language: "en",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { parentId: parent.id, childId: child.id, token: login.sessionToken };
}

const get = (token: string) =>
  new Request("https://example.test", { headers: { authorization: `Bearer ${token}` } });
const post = (token: string | null, body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
const params = (sessionId: string) => ({ params: Promise.resolve({ sessionId }) });

async function start(token: string, topicId: string) {
  const res = await startRoute(post(token, { topicId }));
  expect(res.status).toBe(201);
  return ((await res.json()) as { sessionId: string }).sessionId;
}
async function view(token: string, id: string) {
  const res = await viewRoute(get(token), params(id));
  expect(res.status).toBe(200);
  return res.json();
}
async function answer(token: string, id: string, body: object) {
  const res = await answerRoute(post(token, body), params(id));
  return { status: res.status, body: await res.json() };
}

/** Every key anywhere in a JSON value (to prove no answer key or marking key is sent). */
function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keys(x, out);
    }
  return out;
}
/**
 * In a lesson `mark` is also what a step points at in its picture ({on: "start"}) or a tick or a
 * cross on a card of the example. Nothing else may go by that name: never a question's marking.
 */
function onlyLessonMarks(v: unknown, where: string) {
  if (Array.isArray(v)) return v.forEach((x) => onlyLessonMarks(x, where));
  if (!v || typeof v !== "object") return;
  for (const [k, x] of Object.entries(v)) {
    if (k === "mark" && x !== "yes" && x !== "no") {
      expect(typeof (x as { on?: unknown }).on, where).toBe("string");
      expect("kind" in v, where).toBe(true); // it stands in a picture
    }
    onlyLessonMarks(x, where);
  }
}
const SECRET_KEYS = ["answer", "mark", "facts", "correctAnswer", "workedStep", "tutor", "plan"];

describe("phone practice: the website's engine, no answers before answering", () => {
  it("pictures shown before answering never show the answer, and some are really checked", async () => {
    // FD-0067 (f), review row 11: multiplication no longer shows pictures before answering (its
    // dots counted out the answer, 3a315aa), so the round below could check none. This round is
    // on a Grade 4 topic whose pictures ARE the question (graphs, tallies, pie charts), so the
    // bank-wide rule (leakOf) is applied to real pictures, with each question's own template.
    const { token } = await phoneChild(4);
    const topic = await db.topic.findFirstOrThrow({ where: { code: "G4-T3-03" } });
    const id = await start(token, topic.id);
    let checked = 0;
    for (let i = 0; i < SESSION_LENGTH; i++) {
      const v = await view(token, id);
      const right = await scriptedAnswer(db, id, i, true);
      const first = await answer(token, id, { index: i, answer: right, timeTakenMs: 4000 });
      expect(first.status).toBe(200);
      if (!v.current.visual) continue;
      expect(typeof v.current.visualText).toBe("string");
      const attempt = await db.attempt.findFirstOrThrow({
        where: { practiceSessionId: id, questionIndex: i },
        select: { question: { select: { templateKey: true } } },
      });
      const shown = {
        type: typeof first.body.correctAnswer === "number" ? "numeric" : "multiple_choice",
        prompt: v.current.prompt,
        answer: first.body.correctAnswer,
        visual: v.current.visual,
      };
      expect(
        leakOf(attempt.question?.templateKey ?? "", shown as never),
        v.current.prompt,
      ).toBeNull();
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("a whole maths round: questions without answers, marking, levels, mastery, XP once", async () => {
    const { token, childId, parentId } = await phoneChild(4);
    const id = await start(token, multiplicationId);

    for (let i = 0; i < SESSION_LENGTH; i++) {
      const v = await view(token, id);
      expect(v.index).toBe(i);
      expect(v.current.prompt).toBeTruthy();
      // Unanswered: nothing that gives the answer away, anywhere in the reply.
      for (const k of SECRET_KEYS) expect(keys(v.current).has(k)).toBe(false);
      expect(v.help).toBeNull();
      if (v.current.visual) expect(typeof v.current.visualText).toBe("string");

      const right = await scriptedAnswer(db, id, i, true);
      const first = await answer(token, id, { index: i, answer: right, timeTakenMs: 4000 });
      expect(first.status).toBe(200);
      expect(first.body).toMatchObject({ correct: true, replayed: false, help: null });
      expect(first.body.correctAnswer).toBeTruthy();
      expect(first.body.workedStep).toBeTruthy();
      // The picture shown before answering never showed the answer (dots once counted out
      // 4 × 3; src/practice/picture-leaks.test.ts, 22 December 2026).
      if (v.current.visual) {
        const shown = {
          type: typeof first.body.correctAnswer === "number" ? "numeric" : "multiple_choice",
          prompt: v.current.prompt,
          answer: first.body.correctAnswer,
          visual: v.current.visual,
        };
        expect(leakOf("multiply", shown as never), v.current.prompt).toBeNull();
      }
      expect(Array.isArray(first.body.tutor)).toBe(true); // step-by-step teaching

      // The phone lost the reply and sends the same answer again: same result, nothing new.
      const again = await answer(token, id, { index: i, answer: right, timeTakenMs: 4000 });
      expect(again.status).toBe(200);
      expect(again.body).toMatchObject({ correct: true, replayed: true });
      expect(again.body.correctAnswer).toBe(first.body.correctAnswer);
      expect(again.body.xp).toBeUndefined();
      if (i === SESSION_LENGTH - 1) {
        expect(first.body.finished).toBe(true);
        expect(first.body.xp.earned).toBeGreaterThan(0);
      }
    }

    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(SESSION_LENGTH);
    const xp = await db.xpLedger.findMany({ where: { learnerProfileId: childId } });
    const xpAfter = xp.reduce((n, x) => n + x.amount, 0);
    // A late repeat of the last answer, after the round finished: still no second XP.
    const late = await answer(token, id, {
      index: SESSION_LENGTH - 1,
      answer: await scriptedAnswer(db, id, SESSION_LENGTH - 1, true),
    });
    expect(late.body.replayed).toBe(true);
    const xpLate = (await db.xpLedger.findMany({ where: { learnerProfileId: childId } })).reduce(
      (n, x) => n + x.amount,
      0,
    );
    expect(xpLate).toBe(xpAfter);

    const done = await view(token, id);
    expect(done).toMatchObject({ completed: true, current: null, correctCount: SESSION_LENGTH });

    // Progress lands where the website keeps it: mastery, and the parent's pages.
    expect(await db.mastery.count({ where: { learnerProfileId: childId } })).toBeGreaterThan(0);
    const [overview] = await familyOverview(db, parentId);
    expect(overview.lastActiveAt).not.toBeNull();
    expect(overview.thisWeek.sessions).toBe(1);
    const progress = await childProgress(db, parentId, childId);
    expect(progress.recent[0]).toMatchObject({ id, finished: true, answered: SESSION_LENGTH });
  });

  it("wrong first answer: help ladder, answer kept secret while help is open, then explained", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    const wrong = await scriptedAnswer(db, id, 0, false);
    const first = await answer(token, id, { index: 0, answer: wrong });
    expect(first.status).toBe(200);
    expect(first.body.correct).toBe(false);
    expect(first.body.correctAnswer).toBe("");
    expect(first.body.help).not.toBeNull();

    // Sent again while help is open: still no answer.
    const again = await answer(token, id, { index: 0, answer: wrong });
    expect(again.body).toMatchObject({ replayed: true, correctAnswer: "", workedStep: "" });
    expect(again.body.help).toEqual(first.body.help);
    const v = await view(token, id);
    expect(v.help).toEqual(first.body.help);
    for (const k of ["answer", "mark", "facts"]) expect(keys(v).has(k)).toBe(false);

    // Work through the help steps until the question is explained.
    let finishedHelp = false;
    for (let n = 0; n < 3 && !finishedHelp; n++) {
      const step = (await scriptedHelpAnswer(db, id, true))!;
      const res = await helpRoute(post(token, step), params(id));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.explained.correctAnswer).toBeTruthy();
      if (!body.help) finishedHelp = true;
      // The same try sent twice: refused, nothing recorded twice.
      const dup = await helpRoute(post(token, step), params(id));
      expect(dup.status).toBe(409);
    }
    expect(finishedHelp).toBe(true);
    const tries = await db.helpTry.count({ where: { attempt: { practiceSessionId: id } } });
    expect(tries).toBeGreaterThan(0);
    // Help never changes the round's score.
    expect((await view(token, id)).correctCount).toBe(0);
  });

  it("'Show me how' before answering makes that answer supported, not independent", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    const ex = await exampleRoute(post(token, {}), params(id));
    expect(ex.status).toBe(200);
    const example = await ex.json();
    expect(example.prompt).toBeTruthy();
    expect(example.steps.length).toBeGreaterThan(0);
    await answer(token, id, { index: 0, answer: await scriptedAnswer(db, id, 0, true) });
    const a = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: id, questionIndex: 0 },
    });
    expect(a).toMatchObject({ exampleShown: true, isCorrect: true });
  });

  /** A round whose first question is of this kind. */
  async function roundOf(token: string, grade: number, templateKey: string) {
    const links = await db.question.findMany({
      where: { templateKey, objective: { topic: { grade: { number: grade } } } },
      select: { objective: { select: { topicId: true } } },
    });
    for (let i = 0; i < 200; i++) {
      const id = await start(token, links[i % links.length].objective.topicId);
      const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      const first = (plan as unknown as StoredPlan).items[0];
      if (first.templateKey === templateKey && first.variants)
        return { id, own: first.variants[(first.level ?? 1) - 1] };
      await db.practiceSession.delete({ where: { id } });
    }
    throw new Error(`No round starts with ${templateKey}`);
  }
  type StoredPlan = {
    items: {
      templateKey?: string;
      level?: number;
      variants?: { prompt: string; answer: string }[];
      tap?: { prompt: string; options: { key: string; text: string }[] };
      mark?: { answer: unknown };
    }[];
    exampleBefore?: number[];
    pending?: { index: number; step: string; exampleShown?: boolean };
  };

  it("'Show me how' brings the website's hands-on lesson, beside the words an older app shows", async () => {
    const { token } = await phoneChild(6);
    const { id } = await roundOf(token, 6, "order-numbers");
    const example = await (await exampleRoute(post(token, {}), params(id))).json();
    // As before, for an app that only shows words: no words that point at a picture.
    expect(example.steps.length).toBeGreaterThan(0);
    const said = example.steps.map((s: { say: string }) => s.say).join(" ");
    expect(said).not.toContain(howToEn.order.shorter("|").split("|")[0]);
    expect(said).not.toMatch(/Now you\b/);
    // The lesson: pictures, something to do, a second way, back to the child's own question.
    const { lesson } = example;
    expect(lesson).toMatchObject({ band: "middle", yours: true, heading: "An example" });
    expect(lesson.ways).toHaveLength(2);
    expect(lesson.ways[0][0].say).toContain(howToEn.order.shorter("|").split("|")[0]);
    for (const way of lesson.ways) {
      expect(way.some((s: { show: unknown }) => s.show)).toBe(true);
    }
    expect(lesson.ways.flat().some((s: { act?: unknown }) => s.act)).toBe(true);
    // Recorded as help, once; nothing the child taps in it is known to the server.
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    expect((plan as unknown as StoredPlan).exampleBefore).toEqual([0]);
  });

  it("sends pictures with the example, and never an empty lesson or the child's own answer", async () => {
    // The first in a row: every example would count from the 1st. A shape to name: the words need its picture.
    const pic = (shape: string) => ({ kind: "shape", shape });
    const row = { kind: "row", things: Array(7).fill("flower"), marked: 1 };
    const lengths = [
      { label: "A", length: 8 },
      { label: "B", length: 3 },
    ];
    const bars = { kind: "bars", bars: lengths };
    // `never`: what would give the child's own question away. A shape's name has a drawn lesson now.
    const cases = [
      { grade: 1, key: "ordinal", answer: "1st", visual: row, own: true, never: /\b1st\b/ },
      {
        grade: 1,
        key: "longest-shortest",
        answer: "A",
        visual: bars,
        own: false,
        never: /"length":8\b[^\]]*"length":3\b/,
      },
      {
        grade: 4,
        key: "name-shape",
        answer: "square",
        visual: pic("square"),
        own: false,
        drawn: true,
        never: /"[^"]*\bsquare\b[^"]*"(?!:)/,
      },
    ];
    for (const { grade, key, answer: right, visual, own: isOwn, drawn, never } of cases) {
      const { token } = await phoneChild(grade);
      const { id } = await roundOf(token, grade, key);
      const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
      const stored = plan as unknown as { items: { variants?: object[]; level?: number }[] };
      const item = stored.items[0];
      const slot = item.variants ? item.variants[(item.level ?? 1) - 1] : item;
      const prompt = key === "ordinal" ? "Which place is the circled one in the row?" : null;
      Object.assign(slot, { answer: right, visual, ...(prompt && { prompt }) });
      await db.practiceSession.update({ where: { id }, data: { plan: stored as object } });
      const res = await exampleRoute(post(token, {}), params(id));
      expect(res.status, key).toBe(200);
      const example = await res.json();
      const first = example.lesson.ways[0][0];
      expect(first.show.picture, key).toMatchObject(
        drawn ? { kind: "drawn" } : { kind: "visual", visual: { kind: visual.kind } },
      );
      expect(example.lesson.heading).toBe(isOwn ? "Your question" : "An example");
      // An older app has its own plain steps where a lesson is drawn.
      if (drawn) expect(example.steps.length).toBeGreaterThan(0);
      else expect(example.steps.length).toBe(example.lesson.ways[0].length);
      // An example ends with the child's own question: that step has nothing of the example in it.
      expect(example.lesson.yours, key).toBe(!isOwn);
      const ways = JSON.stringify(example.lesson.ways);
      // The lesson about names shows every shape with its name, so the child's own is not pointed at.
      if (drawn)
        for (const name of ["square", "rectangle"]) expect(ways).toMatch(new RegExp(`"${name}"`));
      const said = JSON.stringify([
        example.prompt,
        example.steps,
        drawn ? [] : example.lesson.ways,
      ]);
      // The words of the child's own picture ("the 1st one is circled") come from the question itself.
      const ownPicture = isOwn ? first.show.words : "-";
      expect(said.replaceAll(ownPicture, ""), key).not.toMatch(never);
    }
  });

  it("no lesson gives the child's own answer away, in any grade", async () => {
    const plain = (t: string) => t.replace(/[ \u00a0]/g, "");
    const kinds: [number, string][] = [
      [1, "number-neighbours"],
      [2, "add-subtract-within"],
      [3, "missing-number"],
      [4, "add-subtract-within"],
      [5, "word-problem"],
      [6, "add-subtract-fractions"],
      [7, "add-subtract-fractions"],
    ];
    for (const [grade, key] of kinds) {
      const { token } = await phoneChild(grade);
      for (let k = 0; k < 4; k++) {
        const { id, own } = await roundOf(token, grade, key);
        const example = await (await exampleRoute(post(token, {}), params(id))).json();
        const where = `${key} grade ${grade}: ${own.prompt}`;
        expect(example.lesson, where).toBeTruthy();
        for (const secret of SECRET_KEYS.filter((k) => k !== "mark"))
          expect(keys(example).has(secret), secret).toBe(false);
        onlyLessonMarks(example, where);
        const answer = plain(String(own.answer));
        // "What is 1 less than 2?": every example would say its answer, 1. Then the lesson is about
        // how to begin the child's own question (firstMoves in why/example.ts), without the answer.
        if (example.prompt === own.prompt) {
          const says = (example.lesson.ways as { say: string }[][]).flat().map((x) => x.say);
          expect(says.length, where).toBeGreaterThan(0);
          expect(givesAway(says, { templateKey: key, answer: String(own.answer) }), where).toBe(
            false,
          );
          expect(answer.length, where).toBe(1);
          await db.practiceSession.delete({ where: { id } });
          continue;
        }
        expect(example.lesson.prompt, where).not.toBe(own.prompt);
        type Step = { say: string; act?: { say: string; options?: { text: string }[] } };
        for (const way of example.lesson.ways as Step[][]) {
          // The last step is the child's own question again: how to start, not the answer.
          const last = plain(way.at(-1)!.say).replace(plain(own.prompt), "");
          if (answer.length > 1) expect(last, where).not.toContain(answer);
          // From 10 up the answer is not said in any step before it (small numbers count jumps).
          const own10 = /^\d+$/.test(answer) && Number(answer) >= 10 && example.lesson.yours;
          const said = way.slice(0, -1).flatMap((s) => numbersIn(s.say));
          if (own10) expect(said, where).not.toContain(Number(answer));
          for (const s of way)
            for (const o of s.act?.options ?? []) expect(plain(o.text), where).not.toBe(answer);
        }
        await db.practiceSession.delete({ where: { id } });
      }
    }
  }, 120_000);

  it("where draft content is off: the steps in words as before, and no lesson of any kind", async () => {
    const { token } = await phoneChild(6);
    const { id } = await roundOf(token, 6, "order-numbers");
    const tapRound = await start(token, nstTopicId);
    state.drafts = false;
    try {
      const example = await (await exampleRoute(post(token, {}), params(id))).json();
      expect(Object.keys(example).sort()).toEqual(["prompt", "steps", "version"]);
      expect((await exampleRoute(post(token, {}), params(tapRound))).status).toBe(404);
      expect(await view(token, tapRound)).not.toHaveProperty("wordLesson");
      const wrong = await answer(token, id, {
        index: 0,
        answer: await scriptedAnswer(db, id, 0, false),
      });
      const res = await helpRoute(
        post(token, { index: 0, step: "again", gaveUp: true }),
        params(id),
      );
      expect(keys([wrong.body, await res.json()]).has("lesson")).toBe(false);
    } finally {
      state.drafts = true;
    }
  });

  it("the child's own question becomes a lesson only once its answer is no secret any more", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    const wrong = await answer(token, id, {
      index: 0,
      answer: await scriptedAnswer(db, id, 0, false),
    });
    expect(wrong.body.help.step).toBe("again");
    expect(keys(wrong.body).has("lesson")).toBe(false);
    expect(keys(await view(token, id)).has("lesson")).toBe(false);
    const step = (await scriptedHelpAnswer(db, id, false))!;
    const res = await (await helpRoute(post(token, step), params(id))).json();
    expect(res.explained.lesson).toMatchObject({ prompt: null, yours: false });
    // Not worked out step by step: it waits behind its button, as before.
    expect(res.explained.lesson).not.toHaveProperty("solved");
    // Nothing is asked: the answer is on the screen already. There is something to do.
    const acts = res.explained.lesson.ways[0].flatMap(
      (s: { act?: { kind: string } }) => s.act ?? [],
    );
    expect(acts.every((a: { kind: string }) => a.kind === "tap")).toBe(true);
    // After a reload the first question is explained the same way beside the new one.
    if (res.help) {
      expect(res.help.first.lesson).toEqual(res.explained.lesson);
      expect((await view(token, id)).help.first.lesson).toEqual(res.explained.lesson);
      expect(res.help.twin).not.toHaveProperty("lesson");
    }
  });

  it("prime factors: the reason under the answer and both ways, only after the answer is shown", async () => {
    const { token } = await phoneChild(7);
    const { id } = await roundOf(token, 7, "prime-factors");
    const wrong = await answer(token, id, {
      index: 0,
      answer: await scriptedAnswer(db, id, 0, false),
    });
    expect(keys(wrong.body).has("lesson")).toBe(false);
    const res = await helpRoute(post(token, { index: 0, step: "again", gaveUp: true }), params(id));
    const { explained, help, outcome, finished } = await res.json();
    // The same line as on the website: why the last number is prime, not only that it is.
    expect(explained.workedStep).toMatch(/ is prime: .*(?:fit into it)/);
    expect(explained.lesson).toMatchObject({
      prompt: null,
      yours: false,
      wayFrom: 2,
      solved: true,
    });
    expect(explained.lesson.ways).toHaveLength(2);
    // One new question to try alone, also after the app is opened again.
    expect({ outcome, finished, step: help.step }).toEqual({
      outcome: "shown",
      finished: false,
      step: "twin",
    });
    expect(help.first.lesson).toEqual(explained.lesson);
    expect((await view(token, id)).help.twin).toEqual(help.twin);
    const next = (await scriptedHelpAnswer(db, id, true))!;
    const last = await (await helpRoute(post(token, next), params(id))).json();
    expect(last).toMatchObject({ outcome: "twin_right", help: null });
    // Right, but after teaching: the child's own answers are as they were.
    const own = await db.attempt.findMany({ where: { practiceSessionId: id } });
    expect(own.map((a) => a.isCorrect)).toEqual([false]);
    const tries = await db.helpTry.findMany({ where: { attemptId: own[0].id } });
    expect(tries.map((t) => t.step).sort()).toEqual(["again", "twin"]);
  });

  /** A Grade 2 English round, with hints, whose first question has a word lesson. */
  async function wordRound(token: string) {
    const topics = await db.topic.findMany({
      where: { subject: { code: "ENGHL" }, grade: { number: 2 } },
      select: { id: true },
    });
    for (let i = 0; i < 80; i++) {
      const res = await startRoute(post(token, { topicId: topics[i % topics.length].id }));
      if (res.status !== 201) continue;
      const { sessionId: id } = await res.json();
      const v = await view(token, id);
      // A question with two choices has no second try: one is wrong, so the other is the answer.
      const choices = (await planOf(id)).items[0].tap?.options.length;
      if (v.wordLesson && !v.noHints && choices !== 2) return id as string;
      await db.practiceSession.delete({ where: { id } });
    }
    throw new Error("No round starts with a word lesson");
  }
  const planOf = async (id: string) =>
    (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as StoredPlan;

  it("a lesson opened during the second try is recorded, and that try is not the child's own", async () => {
    const maths = await phoneChild(4);
    const words = await phoneChild(2);
    for (const [token, id] of [
      [maths.token, await start(maths.token, multiplicationId)],
      [words.token, await wordRound(words.token)],
    ]) {
      const wrong = await scriptedAnswer(db, id, 0, false);
      await answer(token, id, { index: 0, answer: wrong, hintShown: false });
      expect((await planOf(id)).pending).toMatchObject({ index: 0, step: "again" });
      expect((await planOf(id)).pending?.exampleShown).toBeUndefined();
      const opened = await exampleRoute(post(token, {}), params(id));
      expect(opened.status).toBe(200);
      const body = await opened.json();
      expect(body.lesson ?? body.wordLesson).toBeTruthy();
      expect((await planOf(id)).pending).toMatchObject({ step: "again", exampleShown: true });
      const help = (await scriptedHelpAnswer(db, id, true))!;
      expect((await helpRoute(post(token, help), params(id))).status).toBe(200);
      const tries = await db.attempt.findMany({ where: { practiceSessionId: id } });
      expect(tries).toHaveLength(1);
      // The first answer stands as it was: wrong, and before any help.
      expect(tries[0]).toMatchObject({ isCorrect: false, exampleShown: false });
      const [after] = await db.helpTry.findMany({ where: { attemptId: tries[0].id } });
      expect(after).toMatchObject({ step: "again", help: "example", isCorrect: true });
    }
  }, 120_000);

  it("another family's child gets no word lesson, and records nothing in this child's round", async () => {
    const { token } = await phoneChild(2);
    const theirs = await phoneChild(2);
    const id = await wordRound(token);
    const before = await planOf(id);
    expect((await viewRoute(get(theirs.token), params(id))).status).toBe(404);
    const refused = await exampleRoute(post(theirs.token, {}), params(id));
    expect(refused.status).toBe(404);
    expect(keys(await refused.json()).has("wordLesson")).toBe(false);
    expect((await exampleRoute(post(null, {}), params(id))).status).toBe(401);
    expect(await planOf(id)).toEqual(before);
  }, 120_000);

  it("hand-written questions: a word lesson that is help, never the child's own answer", async () => {
    const { token } = await phoneChild(2);
    const topics = await db.topic.findMany({
      where: { subject: { code: "ENGHL" }, grade: { number: 2 } },
      select: { id: true },
    });
    let checked = 0;
    for (let i = 0; i < 80 && checked < 5; i++) {
      const res = await startRoute(post(token, { topicId: topics[i % topics.length].id }));
      if (res.status !== 201) continue;
      const { sessionId: id } = await res.json();
      const v = await view(token, id);
      if (v.wordLesson && !v.noHints) {
        checked++;
        const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
        const before = plan as unknown as StoredPlan;
        expect(before.exampleBefore).toBeUndefined(); // looking whether there is one is no help
        const opened = await (await exampleRoute(post(token, {}), params(id))).json();
        const { wordLesson } = opened;
        expect(wordLesson).toMatchObject({ band: "young", language: "en" });
        // "Put the words in order." is the task, not the question: there the cards count (below).
        const order = v.current.tap.format === "order";
        if (!order) expect(wordLesson.prompt).not.toBe(v.current.tap.prompt);
        expect(opened.steps[0]).toEqual({ say: wordLesson.ways[0][0].say });
        for (const secret of SECRET_KEYS.filter((k) => k !== "mark"))
          expect(keys(opened).has(secret), secret).toBe(false);
        onlyLessonMarks(opened, wordLesson.prompt);
        const { tap, mark } = before.items[0];
        const right = tap!.options.find((o) => o.key === mark!.answer)?.text;
        const tapped = (wordLesson.ways as { act?: { cards: { text: string }[] } }[][])
          .flat()
          .flatMap((s) => s.act?.cards.map((c) => c.text) ?? []);
        if (right && v.current.tap.format === "choose_one") expect(tapped).not.toContain(right);
        const mine = tap!.options.map((o) => o.text);
        if (order) expect(mine.every((x) => tapped.includes(x))).toBe(false);
        await answer(token, id, {
          index: 0,
          answer: await scriptedAnswer(db, id, 0, true),
          hintShown: false,
        });
        const a = await db.attempt.findFirstOrThrow({ where: { practiceSessionId: id } });
        expect(a.exampleShown).toBe(true);
      }
      await db.practiceSession.delete({ where: { id } });
    }
    expect(checked).toBe(5);
  }, 120_000);

  it("tap questions (hand-written, Natural Sciences): no answer key sent, marked on the server", async () => {
    const { token } = await phoneChild(6);
    const id = await start(token, nstTopicId);
    const v = await view(token, id);
    expect(v.current.type).toBe("tap");
    expect(v.current.tap).toBeTruthy();
    for (const k of SECRET_KEYS) expect(keys(v.current).has(k)).toBe(false);
    const res = await answer(token, id, {
      index: 0,
      answer: await scriptedAnswer(db, id, 0, true),
      hintShown: true,
    });
    expect(res.body).toMatchObject({ correct: true, replayed: false });
    const a = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: id, questionIndex: 0 },
    });
    // A hint opened first makes the answer supported (where the question has a hint).
    expect(a.hintShown).toBe(!!v.current.tap.hint);
  });

  it("an answer that does not say whether the hint was opened counts as supported", async () => {
    const { token } = await phoneChild(6);
    const id = await start(token, nstTopicId);
    const kept: boolean[] = [];
    const hints: boolean[] = [];
    for (const [index, told] of [{}, { hintShown: false }].entries()) {
      hints.push(!!(await view(token, id)).current.tap?.hint);
      const right = await scriptedAnswer(db, id, index, true);
      expect((await answer(token, id, { index, answer: right, ...told })).status).toBe(200);
      const a = await db.attempt.findFirstOrThrow({
        where: { practiceSessionId: id, questionIndex: index },
      });
      kept.push(a.hintShown);
    }
    expect(hints[0]).toBe(true);
    expect(kept).toEqual([true, false]);
  });

  it("refuses bad input, unknown sessions, and activities not offered yet", async () => {
    const { token } = await phoneChild(4);
    expect((await startRoute(post(token, { topicId: "nope" }))).status).toBe(400);
    expect((await startRoute(post(token, { topicId: multiplicationId, extra: 1 }))).status).toBe(
      400,
    );
    // A brand-new child has practised nothing, so the quick challenge is not offered yet.
    const quick = await quickRoute(post(token, { subjectCode: "MATH" }));
    expect(quick.status).toBe(404);
    const id = await start(token, multiplicationId);
    expect((await answer(token, id, { index: 0, answer: "x".repeat(51) })).status).toBe(400);
    // Answering ahead of the current question: refused.
    const ahead = await answer(token, id, { index: 3, answer: "1" });
    expect(ahead.status).toBe(409);
    expect((await viewRoute(get(token), params("not-a-uuid"))).status).toBe(404);
  });
});

describe("phone practice: lost connections, repeats and overlaps (review findings)", () => {
  async function xpTotal(childId: string) {
    const rows = await db.xpLedger.findMany({ where: { learnerProfileId: childId } });
    return rows.reduce((n, x) => n + x.amount, 0);
  }

  it("a different answer to a question already answered is refused, not re-marked", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    const right = await scriptedAnswer(db, id, 0, true);
    const wrong = await scriptedAnswer(db, id, 0, false);
    expect((await answer(token, id, { index: 0, answer: right })).body.correct).toBe(true);
    const other = await answer(token, id, { index: 0, answer: wrong });
    expect(other.status).toBe(409);
    expect(other.body).toEqual({ error: "already_answered" });
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(1);
  });

  it("help cannot be skipped from the phone, and the answer stays secret", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    const first = await answer(token, id, {
      index: 0,
      answer: await scriptedAnswer(db, id, 0, false),
    });
    expect(first.body.help).not.toBeNull();
    const skip = await answer(token, id, {
      index: 1,
      answer: await scriptedAnswer(db, id, 1, true),
    });
    expect(skip.status).toBe(409);
    expect(skip.body).toEqual({ error: "help_open" });
    const v = await view(token, id);
    expect(v.index).toBe(0);
    expect(v.help).toEqual(first.body.help);
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(1);
  });

  it("the same final answer sent twice at the same moment: one record, XP once", async () => {
    const { token, childId } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    for (let i = 0; i < SESSION_LENGTH - 1; i++) {
      await answer(token, id, { index: i, answer: await scriptedAnswer(db, id, i, true) });
    }
    const last = SESSION_LENGTH - 1;
    const right = await scriptedAnswer(db, id, last, true);
    const [a, b] = await Promise.all([
      answer(token, id, { index: last, answer: right }),
      answer(token, id, { index: last, answer: right }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect([a.body.replayed, b.body.replayed].sort()).toEqual([false, true]);
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(SESSION_LENGTH);
    const entries = await db.xpLedger.count({
      where: { learnerProfileId: childId, practiceSessionId: id },
    });
    const total = await xpTotal(childId);
    // Once more, later: nothing changes.
    await answer(token, id, { index: last, answer: right });
    expect(
      await db.xpLedger.count({ where: { learnerProfileId: childId, practiceSessionId: id } }),
    ).toBe(entries);
    expect(await xpTotal(childId)).toBe(total);
  });

  it("'Show me how' and an answer at the same moment: neither undoes the other", async () => {
    for (let round = 0; round < 3; round++) {
      const { token } = await phoneChild(4);
      const id = await start(token, multiplicationId);
      const wrong = await scriptedAnswer(db, id, 0, false);
      const [, ans] = await Promise.all([
        exampleRoute(post(token, {}), params(id)),
        answer(token, id, { index: 0, answer: wrong }),
      ]);
      expect(ans.status).toBe(200);
      // The wrong answer opened help; the example's write must not have wiped it.
      const v = await view(token, id);
      expect(v.help).not.toBeNull();
      expect(v.index).toBe(0);
      const again = await answer(token, id, { index: 0, answer: wrong });
      expect(again.body.correctAnswer).toBe("");
    }
  });

  it("a help try and the next answer at the same moment: help is not reopened", async () => {
    const { token } = await phoneChild(4);
    const id = await start(token, multiplicationId);
    await answer(token, id, { index: 0, answer: await scriptedAnswer(db, id, 0, false) });
    const step = (await scriptedHelpAnswer(db, id, true))!;
    const next = await scriptedAnswer(db, id, 1, true);
    await Promise.all([
      helpRoute(post(token, step), params(id)),
      answer(token, id, { index: 1, answer: next }),
    ]);
    const v = await view(token, id);
    // Either the help finished first (then question 2 may be answered) or the answer was
    // refused because help was open; never an old help step back on screen.
    if (v.help) expect(v.help.step).toBe("twin");
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
    const pending = (s.plan as { pending?: { index: number } }).pending;
    if (pending) expect(pending.index).toBe(0);
  });
});

describe("phone practice: whose session it is", () => {
  it("another family's child cannot see or answer it; no token, no access", async () => {
    const mine = await phoneChild(4);
    const theirs = await phoneChild(4);
    const id = await start(mine.token, multiplicationId);
    expect((await viewRoute(get(theirs.token), params(id))).status).toBe(404);
    const right = await scriptedAnswer(db, id, 0, true);
    expect((await answer(theirs.token, id, { index: 0, answer: right })).status).toBe(404);
    expect((await exampleRoute(post(theirs.token, {}), params(id))).status).toBe(404);
    expect(
      (await helpRoute(post(theirs.token, { index: 0, step: "again", gaveUp: true }), params(id)))
        .status,
    ).toBe(404);
    expect((await answerRoute(post(null, { index: 0, answer: right }), params(id))).status).toBe(
      401,
    );
    expect(await db.attempt.count({ where: { practiceSessionId: id } })).toBe(0);
  });

  it("#109: tells a Grade 1 child to ask someone at the start of a round in the added language only", async () => {
    // Not from the topics' own order: every topic with stored questions in the two languages.
    const topicOf = async (subject: string, grade: number) =>
      (
        await db.question.findFirstOrThrow({
          where: {
            source: "authored",
            objective: { topic: { subject: { code: subject }, grade: { number: grade } } },
          },
          select: { objective: { select: { topicId: true } } },
          orderBy: { authoredKey: "asc" },
        })
      ).objective.topicId;
    const asked = async (grade: number, subject: string) => {
      const { token } = await phoneChild(grade);
      const id = await start(token, await topicOf(subject, grade));
      const first = await view(token, id);
      expect(first.current.tap).toBeTruthy();
      expect(keys(first).has("read")).toBe(false); // no recording exists
      await answer(token, id, { index: 0, answer: await scriptedAnswer(db, id, 0, true) });
      const second = await view(token, id);
      expect(second.index).toBe(1);
      expect(second.current).not.toHaveProperty("askToRead");
      return { ask: first.current.askToRead === true, prompt: first.current.prompt as string };
    };
    const fal = await asked(1, "AFRFAL");
    expect(fal.ask).toBe(!/^Soek dié woord/.test(fal.prompt));
    // Controls: the child's own language, and an older child.
    expect((await asked(1, "ENGHL")).ask).toBe(false);
    expect((await asked(4, "AFRFAL")).ask).toBe(false);
  });

  it("works in production too (founder directive, 22 December 2026: one application)", async () => {
    const { token } = await phoneChild(4);
    state.production = true;
    try {
      expect((await startRoute(post(token, { topicId: multiplicationId }))).status).toBe(201);
      expect((await startRoute(post("x".repeat(43), { topicId: multiplicationId }))).status).toBe(
        401,
      );
    } finally {
      state.production = false;
    }
  });
});
