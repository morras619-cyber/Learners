/**
 * The last screen after a day that did not go well, website and phone, in both languages: "Good
 * try!", never "Great work!" or "You got 0 out of 10!", and nothing celebrates. A check-up ends the
 * same way whatever the answers were. Real database, made-up children only.
 */
import { createRequire } from "node:module";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  /** How the journey ended, put over a real finished sitting. */
  finished: null as null | "alone" | "grown-up" | "not-yet",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: "none" }),
}));
vi.mock("@/learning/engine/sitting", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/learning/engine/sitting")>();
  return {
    ...real,
    sittingView: async (...args: Parameters<typeof real.sittingView>) => {
      const v = await real.sittingView(...args);
      return v?.end && state.finished
        ? { ...v, end: { ...v.end, finished: state.finished, howItWent: null } }
        : v;
    },
  };
});

import { GET as checkupRoute } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { GET as journeyRoute } from "@/app/api/mobile/v1/journeys/[sessionId]/route";
import { GET as openRoute } from "@/app/api/mobile/v1/practice/open/route";
import { GET as roundRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import CheckupPage from "@/app/kids/checkup/[sessionId]/page";
import JourneyPage from "@/app/kids/journey/[sessionId]/page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { displayTitle } from "@/components/kids/title";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { stepEnd } from "@/diagnosis/step-end";
import type { DxKind } from "@/diagnosis/checkup";
import {
  checkupAnswers,
  driveSitting,
  skillRow,
  wrongOf,
} from "@/learning/engine/__fixtures__/journeys";
import { startExtraPractice, startSkillSitting } from "@/learning/engine/sitting";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { scriptedAnswer, startPractice, submitAnswer, submitHelp } from "@/practice/session";

const { sessionView, endTitle, endLines, notYetToday } = createRequire(import.meta.url)(
  "../../../mobile/tutorFlow.cjs",
);
const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const LANGS = ["en", "af"] as const;
type Lang = (typeof LANGS)[number];
const SAY = {
  en: {
    great: "Great work!",
    good: "Good try!",
    grownUp: "Let's do this one with a grown-up next.",
    later: "We'll come back to this one another time.",
    done: "Done for today. Thank you for trying!",
    ten: "You answered 10 questions today.",
    score: /You got \d/,
    thanks: "Thank you! Your answers help me teach you.",
  },
  af: {
    great: "Mooi werk!",
    good: "Mooi probeer!",
    grownUp: "Kom ons doen hierdie een saam met 'n grootmens.",
    later: "Ons kom later weer na hierdie een terug.",
    done: "Klaar vir vandag. Dankie dat jy probeer het!",
    ten: "Jy het vandag 10 vrae beantwoord.",
    score: /Jy het \d+ uit/,
    thanks: "Dankie! Jou antwoorde help my om jou te leer.",
  },
};

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  state.finished = null;
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(language: Lang) {
  const parent = await db.user.create({
    data: { email: `notyet-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    ...{ nickname: "Lindi", gradeNumber: 6, avatarKey: "lion", pin: "1234", consent: true },
    ...{ language, homeLanguage: language },
  });
  const { token } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, token, c.id, "1234");
  if (!login.ok) throw new Error("login failed");
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  return { learner, token: login.sessionToken };
}
type Kid = Awaited<ReturnType<typeof child>>;

const at = <T>(params: T) => ({ params: Promise.resolve(params) }) as never;
const get = (kid: Kid) =>
  new Request("https://example.test/api", { headers: { authorization: `Bearer ${kid.token}` } });
const read = async (html: Promise<string>) => (await html).replaceAll("&#x27;", "'");
/** Nothing celebrates: a still buddy and no confetti (the old look's coloured bits). */
const calm = (html: string) => {
  expect(html).not.toContain('data-mood="happy"');
  expect(html).not.toContain("h-2.5 w-5");
};
/** The page in the new look and the old one. */
async function bothLooks(page: () => Promise<string>, check: (html: string) => void) {
  for (const on of [true, false]) {
    switchTo(on);
    check(await read(page()));
  }
  switchTo(true);
}

async function sitting(kid: Kid, right: boolean) {
  const now = new Date();
  const skill = await checkupAnswers(db, kid.learner.id, "FR6-ADDSUB", now, {
    ...{ answers: 6, right: 0, days: 3, code: "ADDS_TOPS_AND_BOTTOMS" },
  });
  const s = await startSkillSitting(db, kid.learner, skill.id, now);
  if (!s.ok) throw new Error(s.reason);
  const answer = (q: Parameters<typeof wrongOf>[0]) => (right ? q.answer : wrongOf(q));
  expect(await driveSitting(db, kid.learner, s.sessionId, now, { answer })).toBeNull();
  return { skillId: skill.id, sessionId: s.sessionId, now };
}
const journeyPage = (sessionId: string) => () => renderPage(JourneyPage(at({ sessionId })));
const onPhone = async (kid: Kid, sessionId: string) =>
  sessionView(await (await journeyRoute(get(kid), at({ sessionId }))).json(), sessionId, "journey");

describe.each(LANGS)("a teaching sitting (%s)", (language) => {
  const w = SAY[language];
  const lang = language === "af" ? 1 : 0;

  it("that ends by asking a grown-up, or 'not yet', is no reason to celebrate", async () => {
    const kid = await child(language);
    const { sessionId } = await sitting(kid, true);
    for (const [how, line] of [
      ["grown-up", w.grownUp],
      ["not-yet", w.later],
    ] as const) {
      state.finished = how;
      await bothLooks(journeyPage(sessionId), (html) => {
        expect(html).toContain(w.good);
        expect(html).toContain(line);
        expect(html).not.toContain(w.great);
        calm(html);
      });
      const view = await onPhone(kid, sessionId);
      expect(endTitle(view, lang)).toBe(w.good);
      expect(endLines(view, lang)[0]).toBe(line);
      expect(notYetToday(view)).toBe(true);
    }
    // "You can do this on your own" is still celebrated.
    state.finished = "alone";
    await bothLooks(journeyPage(sessionId), (html) => expect(html).toContain(w.great));
    expect(notYetToday(await onPhone(kid, sessionId))).toBe(false);
  }, 120_000);

  it.each([false, true])(
    "extra practice, all right: %s",
    async (right) => {
      const kid = await child(language);
      const { skillId, now } = await sitting(kid, true);
      const s = await startExtraPractice(db, kid.learner, skillId, now);
      if (!s.ok) throw new Error(s.reason);
      const answer = (q: Parameters<typeof wrongOf>[0]) => (right ? q.answer : wrongOf(q));
      expect(await driveSitting(db, kid.learner, s.sessionId, now, { answer })).toBeNull();
      await bothLooks(journeyPage(s.sessionId), (html) => {
        expect(html.includes(w.good) && html.includes(w.done)).toBe(!right);
        expect(html.includes(w.great)).toBe(right);
        if (!right) calm(html);
      });
      const view = await onPhone(kid, s.sessionId);
      expect(view.extra).toBe(true);
      expect(endTitle(view, lang) === w.good).toBe(!right);
      expect(endLines(view, lang)[0] === w.done).toBe(!right);
    },
    120_000,
  );
});

describe.each(LANGS)("an everyday round (%s)", (language) => {
  const w = SAY[language];
  const topic = () =>
    db.topic.findFirstOrThrow({
      where: { subject: { code: "MATH" }, grade: { number: 6 }, title: "COMMON FRACTIONS" },
      include: { names: { where: { language } } },
    });

  it.each([0, 4, 5])(
    "%i of 10 right",
    async (rightOnes) => {
      const kid = await child(language);
      const t = await topic();
      const id = (await startPractice(db, kid.learner, t.id, opts))!;
      // Its name is the child's own, in sentence case: on the round and in "Carry on".
      const name = displayTitle(t.names[0]?.title ?? t.title);
      const { open } = await (await openRoute(get(kid))).json();
      expect(open.map((x: { topic: { title: string } }) => x.topic.title)).toEqual([name]);
      const view = async () => (await roundRoute(get(kid), at({ sessionId: id }))).json();
      expect((await view()).topic).toMatchObject({ id: t.id, title: name });
      expect(name).not.toBe(t.title);

      for (let index = 0; index < 10; index++) {
        const answer = await scriptedAnswer(db, id, index, index < rightOnes);
        const r = await submitAnswer(db, kid.learner.id, { sessionId: id, index, answer });
        if (r.ok && r.help) {
          const { step } = r.help;
          const gave = { sessionId: id, index, step, gaveUp: true };
          expect((await submitHelp(db, kid.learner.id, gave)).ok).toBe(true);
        }
      }
      const short = rightOnes < 5;
      await bothLooks(
        () => renderPage(PracticePage(at({ sessionId: id }))),
        (html) => {
          expect(html.includes(w.good)).toBe(short);
          expect(html.includes(w.ten)).toBe(short);
          expect(html.includes(w.great)).toBe(!short);
          expect(w.score.test(html)).toBe(!short);
          if (short) calm(html);
        },
      );
      const { lines } = (await view()).end;
      expect(lines[0] === w.ten).toBe(short);
      expect(w.score.test(lines[0])).toBe(!short);
    },
    120_000,
  );
});

describe.each(LANGS)("a check-up (%s)", (language) => {
  const w = SAY[language];

  it("ends in the same words whether all or nothing was right", async () => {
    const { topicId } = await skillRow(db, "FR6-EQUIV");
    const ends: string[][] = [];
    for (const how of ["right", "wrong"] as const) {
      const kid = await child(language);
      const s = await startCheckup(db, kid.learner, topicId, opts);
      if (!s.ok) throw new Error(s.reason);
      const { sessionId } = s;
      for (let index = 0; index < 60; index++) {
        const row = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
        if (row.completedAt) break;
        const answer = await scriptedDxAnswer(db, sessionId, index, how);
        await submitDx(db, kid.learner.id, { sessionId, index, answer }, opts);
      }
      const said: string[] = [];
      await bothLooks(
        () => renderPage(CheckupPage(at({ sessionId }))),
        (html) => {
          expect(html).toContain(w.thanks);
          for (const praise of [w.great, w.good, "Well done", "Mooi so"])
            expect(html).not.toContain(praise);
          calm(html);
          // Only the points earned, in the old look, are the child's own.
          said.push(
            html
              .replaceAll(sessionId, "")
              .replace(/<[^>]+>/g, " ")
              .replace(/\+\d+ XP/, ""),
          );
        },
      );
      ends.push(said);
      const reply = await (await checkupRoute(get(kid), at({ sessionId }))).json();
      expect(reply.completed).toBe(true);
      expect(reply.end.lines).toContain(w.thanks);
      said.push(JSON.stringify([reply.end, reply.practise?.label]));
    }
    expect(ends[0]).toEqual(ends[1]);
  }, 120_000);

  it("a planned step's end is counted from its own answers, for this child only", async () => {
    const kid = await child(language);
    const { sessionId, now } = await sitting(kid, false);
    void now;
    const row = await db.practiceSession.findUniqueOrThrow({
      where: { id: sessionId },
      include: { topic: { include: { subject: true } } },
    });
    const view = { kind: "independent" as DxKind, sessionId, topic: row.topic, rightWithHelp: 0 };
    const end = (learner: Kid["learner"]) => stepEnd(db, learner, view as never, opts);
    expect(await end(kid.learner)).toEqual({ title: w.good, lines: [w.done], celebrate: false });
    const stranger = await child(language);
    expect((await end(stranger.learner)).celebrate).toBe(true);
  }, 120_000);
});
