/**
 * LE9.19, the phone's SCREENS on the real server: the phone app itself (mobile/MobileAccess.js and
 * everything it opens) runs here with nothing made up between it and the server. Every request the
 * app sends goes to the real route (src/app/api/mobile/v1), every reply goes through the app's own
 * reply checks, and four made-up children live their weeks by tapping the buttons they see.
 * The other three family files (mobile-family-journey, -young and -languages) hold what the server
 * says; mobile/tests/childScreens.test.cjs holds the screens with made-up replies. This one holds
 * what a child READS when the two are put together.
 *
 *   Mieke, Grade 2, in Afrikaans: right only with help. A grown-up is asked, and the skill rests.
 *   Palesa, Grade 6: does not get there on the app's teaching; her topic page rests it too.
 *   Naledi, Grade 7: understands after the first explanation, and still knows it weeks later.
 *   Johan, Grade 5, in Afrikaans: only his first day, with the welcome (Grade 4 and up).
 *
 * What a screen must say is taken from the database (the skill's own name, the stored question, the
 * lesson's own steps) and from the test's own list of what the child did, never from the reply.
 *
 * Invented children and software only, and no phone: the React Native parts are plain stand-ins
 * (mobile/tests/fixtures/renderNative.cjs), so nothing here says how a screen looks or whether it
 * fits. It is NOT evidence that the app helps real children learn.
 */
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import type { DxQuestion } from "@/diagnosis/generators";
import { displayTitle } from "@/components/kids/title";
import { helpOfferFor } from "@/i18n/help-offer";
import { kindNameFor } from "@/i18n/kind-names";
import { kindName } from "@/i18n/parent/part-names";
import { topicNameFor } from "@/i18n/young-topics";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { createEvent } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { createLinkCode } from "@/lib/phone-link";
import { childTopicName } from "@/lib/topic-name";
import { seededRng } from "@/practice/numbers";
import { scriptedAnswer, scriptedHelpAnswer } from "@/practice/session";

const db = testDb();
state.db = db;

// ─── The phone ───

/** A part of the screen: its kind, what it was given, and what is in it. */
type Part = { type?: string; text?: string; props: Record<string, never>; children?: Part[] };
type App = {
  all: () => Part[];
  buttons: () => Part[];
  nameOf: (b: Part) => string;
  text: () => string;
  settle: () => Promise<void>;
  layout: () => Promise<void>;
  type: (name: string, value: string) => Promise<void>;
  close: () => Promise<void>;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Reply = any;
const phoneFile = (file: string) => createRequire(import.meta.url)(`../../mobile/${file}`);
const { React, loadScreen, render } = phoneFile("tests/fixtures/renderNative.cjs");
const { WORDS: TUTOR } = phoneFile("tutorFlow.cjs");
const { finishTitle } = phoneFile("challengeWords.cjs");
const { REASON_WORDS } = phoneFile("liveCheckup.cjs");
const { WORDS: PLAN } = phoneFile("planWords.cjs");
const { WORDS: WELCOME } = phoneFile("welcomeFlow.cjs");

const BASE = "https://phone.example.test";
const ROOT = "/api/mobile/v1/";
const DIR = join(process.cwd(), "src/app/api/mobile/v1");
/** The server's real doors, by address. "extra" before "[sessionId]", as Next.js does. */
const DOORS = readdirSync(DIR, { recursive: true, encoding: "utf8" })
  .filter((file) => basename(file) === "route.ts")
  .map((file) => ({ file, parts: dirname(file).split("/") }))
  .sort((a, b) => a.file.split("[").length - b.file.split("[").length);

/** Every request of the phone and what came back, for the child who is signed in. */
let sent: { method: string; path: string; status: number; body: Reply }[] = [];
let waiting = 0;
/** The app's own `fetch`: straight into the server's route. */
async function toTheServer(address: string, init: RequestInit) {
  waiting++;
  try {
    const { pathname } = new URL(address);
    const parts = pathname.slice(ROOT.length).split("/").map(decodeURIComponent);
    const door = DOORS.find(
      (d) =>
        d.parts.length === parts.length &&
        d.parts.every((p, i) => p.startsWith("[") || p === parts[i]),
    );
    if (!door) throw new Error(`the phone asked for a page that does not exist: ${address}`);
    const params = Object.fromEntries(
      door.parts.flatMap((p, i) => (p.startsWith("[") ? [[p.slice(1, -1), parts[i]]] : [])),
    );
    const method = init.method ?? "GET";
    const route = await import(join(DIR, door.file));
    const { headers, body } = init;
    const reply: Response = await route[method](new Request(address, { method, headers, body }), {
      params: Promise.resolve(params),
    });
    const said = await reply.clone().json();
    // A reply over a network never comes at once.
    await new Promise((r) => setTimeout(r, 1));
    sent.push({ method, path: parts.join("/"), status: reply.status, body: said });
    return reply;
  } finally {
    waiting--;
  }
}

let app: App;
/** Until every reply is in and shown. */
async function quiet() {
  for (let still = 0; still < 2;) {
    await app.settle();
    still = waiting ? 0 : still + 1;
  }
  await app.layout();
  if (waiting) await quiet();
}
/** What a button says, on one line. */
const nameOf = (b: Part) => app.nameOf(b).replace(/\s+/g, " ").trim();
const names = () => app.buttons().map(nameOf);
const picture = () =>
  JSON.stringify([
    app.text(),
    app.buttons().map((b) => [nameOf(b), b.props.disabled, b.props.accessibilityState]),
    app.all().map((n) => n.props?.value),
  ]);
const canTap = (name: string) => app.buttons().some((b) => nameOf(b) === name && !b.props.disabled);
/** Tap the button with exactly this name. A tap that changes nothing and asks nothing is a fault. */
async function tap(wanted: string) {
  // "6 600" is written with a space that does not break; both sides are read on one line.
  const name = wanted.replace(/\s+/g, " ").trim();
  const b = app.buttons().find((x) => nameOf(x) === name && !x.props.disabled);
  if (!b)
    throw new Error(`no button "${name}" to tap on:\n${app.text()}\n— ${names().join(" | ")}`);
  const [before, asked] = [picture(), sent.length];
  (b.props.onPress as () => void)();
  await quiet();
  expect(picture() !== before || sent.length > asked, `"${name}" does nothing`).toBe(true);
}

// ─── The made-up family ───

type Kid = {
  name: string;
  grade: number;
  /** 0: English, 1: Afrikaans, as in the phone's own word lists. */
  lang: 0 | 1;
  pin: string;
  skill: string;
  /** The child's made-up rule: right on this skill now? On every other skill always right. */
  knows: (m: { read: Set<number>; helped: boolean }) => boolean;
  id: string;
  topicId: string;
  skillId: string;
  /** The explanations of the skill the child has read, page by page. */
  read: Set<number>;
  taught: { day: number; explanation: number }[];
  /** Every answer on the skill, as the child tapped it. */
  answered: { day: number; where: string; helped: boolean; right: boolean }[];
  /** The last screen of every teaching sitting on the skill. */
  ends: { day: number; said: string; allRight: boolean; lesson: boolean }[];
  /** What the home invited to, day by day. */
  offered: { day: number; kind: string; skillId: string | null; topicId: string | null }[];
  /** The other pages the child opened, as read: "progress", "calendar", "exams", "topic". */
  pages: Record<string, { text: string; buttons: string[] }>;
};
const kid = (k: Pick<Kid, "name" | "grade" | "lang" | "pin" | "skill" | "knows">): Kid => ({
  ...k,
  ...{ id: "", topicId: "", skillId: "", read: new Set() },
  ...{ taught: [], answered: [], ends: [], offered: [], pages: {} },
});
const Mieke = kid({
  ...{ name: "Mieke", grade: 2, lang: 1, pin: "2468", skill: "ADD2-TO20" },
  knows: (m) => m.helped,
});
const Palesa = kid({
  ...{ name: "Palesa", grade: 6, lang: 0, pin: "8642", skill: "DEC6-COMPARE" },
  knows: () => false,
});
const Naledi = kid({
  ...{ name: "Naledi", grade: 7, lang: 0, pin: "7531", skill: "FUN7-RULE" },
  knows: (m) => m.read.size > 0,
});
const Johan = kid({
  ...{ name: "Johan", grade: 5, lang: 1, pin: "1357", skill: "MUL5-3BY2" },
  knows: () => false,
});
const KIDS = [Mieke, Palesa, Naledi, Johan];

const FIRST_DAY = Date.parse("2027-04-12T13:00:00Z"); // a Monday, 15:00 in South Africa
const DAY = 86_400_000;
const LAST_DAY = 33;
/** Decision #95: nothing is asked about a resting skill, so it is taught again later than before. */
const RESTED_UNTIL = 50;
let today = 0;
/** A child needs time for every answer: no two are given in the same moment. */
const later = (seconds: number) => vi.setSystemTime(Date.now() + seconds * 1000);
/** The app's own words in the child's language. */
const say = (k: Kid, en: string, af: string) => (k.lang ? af : en);
/** The newest good reply from an address. */
const replyOf = (path: RegExp) => sent.findLast((x) => path.test(x.path) && x.status < 300);

// ─── What every screen is held to ───

/** A percentage: only ever in the maths itself. */
const PERCENT = /\d ?%|per ?cent|persent/i;
/** Claims and labels no child may read, and computer words. */
const NEVER =
  /master|bemeester|proven|diagnos|struggl|sukkel|lazy|\blui\b|behind|\bagter\b|fail|undefined|\bnull\b|\bNaN\b|\[object/i;
/** Praise that no last screen gives after a day with nothing right, nor after a check-up. */
const PRAISE = /Great work|Well done|Puik werk|Mooi so|Mooi werk/;
/** Common English words that an Afrikaans screen never has, the app's own buttons among them. */
const ENGLISH =
  /\b(the|and|you|your|which|what|how|many|with|from|each|next|back|question|answer|today|home|practi[sc]e|learn|try|again|done|finish|to|for|this|that|show|more|less|has|have|here)\b/i;
/**
 * Official topic names that have no Afrikaans yet (open question 441): the only English words an
 * Afrikaans child may read outside a language subject. From the database, never from the screen.
 */
const untranslated: string[] = [];
/** Topics, skills and official objectives with the word in them ("Fractions and percentages"). */
const percentNames: string[] = [];
/** Every piece of text in a stored question or lesson, longest first. */
const wordsOf = (v: unknown): string[] =>
  (typeof v === "string"
    ? [v]
    : v && typeof v === "object"
      ? Object.values(v).flatMap(wordsOf)
      : []
  ).sort((a, b) => b.length - a.length);
/** Everything there is to read or hear on the screen now. */
const onScreen = () =>
  [app.text(), ...app.all().map((n) => (n.props?.accessibilityLabel as string) ?? "")].join("\n");

/**
 * One screen, as this child reads it. `inEnglish`: a language subject is open. `work`: the stored
 * question, lesson or curriculum text that is open: its own percentages are maths and not a mark,
 * and its own words ("behind", "in front of") are not about the child.
 */
function reads(k: Kid, { inEnglish = false, work = null as unknown } = {}) {
  const where = `${k.name}, day ${today}:\n${app.text()}`;
  let said = onScreen();
  expect(said.trim(), where).not.toBe("");
  const taught = wordsOf(work).filter((x) => PERCENT.test(x) || NEVER.test(x));
  const itself = [...percentNames, ...taught].reduce((left, x) => left.replaceAll(x, ""), said);
  expect(itself, where).not.toMatch(NEVER);
  expect(itself, where).not.toMatch(PERCENT);
  if (k.lang && !inEnglish) {
    for (const name of untranslated) said = said.replaceAll(name, "");
    expect(said, where).not.toMatch(ENGLISH);
  }
  // Nothing went wrong, and nothing is still loading.
  const kinds = app.all().map((n) => (n.props?.accessibilityRole as string) ?? n.type);
  expect(kinds, where).not.toContain("alert");
  expect(kinds, where).not.toContain("ActivityIndicator");
  // Every button has a name and does something, and the child is never stuck.
  for (const b of app.buttons()) {
    expect(nameOf(b), where).not.toBe("");
    expect(typeof b.props.onPress, `${nameOf(b)} in ${where}`).toBe("function");
  }
  expect(app.buttons().filter((b) => !b.props.disabled).length, where).toBeGreaterThan(0);
}

type StoredPlan = {
  items: { q: DxQuestion; skillId?: string; skillCode?: string }[];
  pending?: { twin?: { q: DxQuestion } };
};
/** The server's own record: what is asked, and which button this made-up child would press. */
const planOf = async (id: string) =>
  (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as unknown as StoredPlan;
const skills = new Map<string, { code: string; childName: string; childNameAf: string }>();
const skillName = (k: Kid, id: string) => skills.get(id)![k.lang ? "childNameAf" : "childName"];

/** Grades 1 to 3 read friendly names (src/i18n/young-topics.ts). */
const named = (k: Kid) => childTopicName({ gradeNumber: k.grade, language: k.lang ? "af" : "en" });

/** A topic's name for this child: the official one in Afrikaans where there is one. */
async function topicName(k: Kid, id: string) {
  const t = await db.topic.findUniqueOrThrow({
    where: { id },
    include: { names: { where: { language: "af" } } },
  });
  return named(k)((k.lang && t.names[0]?.title) || t.title);
}

/** A wrong answer that names no mix-up (a plain gap); null where every wrong option names one. */
function wrongTo(q: DxQuestion): string | null {
  const coded = (key: string) => !!(q.wrong as Record<string, string | undefined>)[key];
  if (q.type === "multiple_choice")
    return q.choices.find((c) => c.key !== q.answer && !coded(c.key))?.key ?? null;
  if (q.type === "fraction") return ["1/97", "1/89", "1/83"].find((x) => !coded(x))!;
  return [1, 2, 3, 5, 7].map((d) => String(Number(q.answer) + d)).find((x) => !coded(x))!;
}

/** A lesson, page by page to its end: every step the database has, whole and in order. */
async function readsLesson(k: Kid, v: Reply) {
  const { steps } = await db.skillLesson.findFirstOrThrow({
    where: {
      ...{ skillId: v.lesson.skillId, explanation: v.lessonExplanation },
      language: k.lang ? "af" : "en",
    },
  });
  const pages = steps as { text: string }[];
  expect(pages.length).toBeGreaterThan(1);
  for (const [i, { text }] of pages.entries()) {
    reads(k, { work: steps });
    expect(app.text()).toContain(text);
    expect(app.text()).toContain(`${i + 1} / ${pages.length}`);
    expect(app.text()).toContain(skillName(k, v.lesson.skillId));
    const another = say(k, "Here is another way.", "Hier is 'n ander manier.");
    expect(app.text().includes(another)).toBe(v.lessonExplanation === 2);
    const last = i === pages.length - 1;
    await tap(last ? say(k, "I've finished", "Ek is klaar") : say(k, "Next", "Volgende"));
  }
  if (v.lesson.skillId !== k.skillId) return;
  k.taught.push({ day: today, explanation: v.lessonExplanation });
  k.read.add(v.lessonExplanation);
}

/** One check-up, teaching sitting or practice of a skill, tapped through to its last screen. */
async function sitting(k: Kid) {
  const w = TUTOR[k.lang];
  const [go, next] = [say(k, "Continue", "Gaan voort"), say(k, "Next", "Volgende")];
  const mine: Kid["answered"] = [];
  /** Every first try in this sitting, on any skill: was it right? */
  const tries: boolean[] = [];
  let lesson = false;
  for (let guard = 0; guard < 200; guard++) {
    later(20);
    const last = replyOf(/^(checkups|journeys)\/[0-9a-f-]{36}(\/|$)/);
    const v = replyOf(/^(checkups|journeys)\/[0-9a-f-]{36}$/)?.body;
    if (!last || !v) throw new Error("no sitting is open");
    const plan = await planOf(last.path.split("/")[1]);
    reads(k, { work: [plan, v.lesson] });
    const checkup = last.path.startsWith("checkups");
    if (app.text().includes(REASON_WORDS[k.lang].title)) {
      await tap(REASON_WORDS[k.lang].skip);
      continue;
    }
    // Which skill this is about is always on a teaching screen, by its own name.
    if (!checkup) expect(app.text()).toContain(skillName(k, v.skillId));
    if (v.completed) {
      if (checkup && v.practise !== undefined) {
        // A check-up never says how it went: thanked, whatever the answers were.
        expect(app.text()).toContain(
          say(
            k,
            "Thank you! Your answers help me teach you.",
            "Dankie! Jou antwoorde help my om jou te leer.",
          ),
        );
        expect(app.text()).not.toMatch(PRAISE);
      } else if (tries.length > 0 && !tries.includes(true)) {
        // Nothing right alone, extra practice and "ask a grown-up" too: tried, not "Great work!".
        expect(app.text()).toContain(w.goodTry);
        expect(app.text()).not.toMatch(PRAISE);
      }
      if (!checkup && !v.extra && v.skillId === k.skillId)
        k.ends.push({
          ...{ day: today, said: app.text(), lesson },
          allRight: mine.length > 0 && mine.every((a) => a.right && !a.helped),
        });
      // In the welcome the way on is the welcome's own; elsewhere the child may stop or practise.
      const stop = say(k, "Stop for now", "Stop vir eers");
      return tap(checkup ? (canTap(stop) ? stop : say(k, "Finish", "Klaar")) : go);
    }
    if (v.lessonExplanation) {
      lesson = true;
      await readsLesson(k, v);
      continue;
    }
    const { q, skillId, skillCode } = plan.items[v.index];
    const { help } = last.body;
    const asked = help?.step === "twin" ? plan.pending!.twin!.q : q;
    // Nothing on the screen says how THIS question works before it is answered.
    expect(app.text()).toContain(asked.prompt);
    expect(app.text()).not.toContain(asked.workedStep);
    if (asked.type === "multiple_choice")
      for (const c of asked.choices)
        expect(names().some((n) => n.startsWith(c.label.replace(/\s+/g, " ")))).toBe(true);
    const hard = (skillCode ?? skills.get(skillId!)!.code) === k.skill;
    const helped = !!help || !!v.example;
    const right = !hard || k.knows({ read: k.read, helped });
    const done = { day: today, where: checkup ? "checkup" : (v.mode ?? ""), helped, right };
    if (help && !right) {
      await tap(w.showAnswer);
      expect(app.text()).toContain(asked.workedStep);
      expect(app.text()).not.toMatch(new RegExp([w.gotIt, w.twinRight, w.right].join("|")));
      await tap(next);
      continue;
    }
    if (!help) tries.push(right);
    if (hard) mine.push(done);
    if (hard) k.answered.push(done);
    const answer = right ? asked.answer : wrongTo(asked);
    if (answer === null) await tap(say(k, "I'm not sure", "Ek is nie seker nie"));
    else {
      if (asked.type === "multiple_choice")
        await tap(asked.choices.find((c) => c.key === answer)!.label.replace(/\s+/g, " "));
      else await app.type(say(k, "Your answer", "Jou antwoord"), answer);
      await tap(go);
    }
    const said = replyOf(/^(checkups|journeys)\/[0-9a-f-]{36}\/(answer|help)$/)!.body;
    if (said.help) {
      // Another try: never the word "right", nor the answer in words, while help is open.
      expect(app.text()).toContain(said.help.step === "again" ? w.notQuite : w.nowYou);
      continue;
    }
    if (!said.feedback && !said.explained) {
      // A check-up only thanks: whether it was right is not said.
      expect(app.text()).not.toContain(w.right);
      continue;
    }
    // Right is called right, and wrong is explained.
    reads(k, { work: plan });
    const praise = said.feedback ? [w.right] : [w.gotIt, w.twinRight];
    expect(praise.some((x) => app.text().includes(x))).toBe(right);
    if (!right) expect(app.text()).toContain(asked.workedStep);
    await tap(next);
  }
  throw new Error("the sitting did not end");
}

/** An everyday round on a topic, tapped through to its last screen. */
async function round(k: Kid) {
  const w = TUTOR[k.lang];
  for (let guard = 0; guard < 120; guard++) {
    later(20);
    const last = replyOf(/^practice\/[0-9a-f-]{36}(\/(answer|help))?$/)!;
    const v = replyOf(/^practice\/[0-9a-f-]{36}$/)!.body;
    const id = last.path.split("/")[1];
    // The worked example is asked for on its own, when the child opens it or a topic is new.
    const shown = sent.findLast((x) => x.path === `practice/${id}/example` && x.status < 300);
    reads(k, { work: [await planOf(id), v.example, last.body.example, shown?.body] });
    const on = [
      say(k, "Next step", "Volgende stap"),
      say(k, "My turn", "My beurt"),
      say(k, "Continue", "Gaan voort"),
    ].find(canTap);
    if (on) {
      await tap(on);
      continue;
    }
    if (v.completed) {
      const { correctCount, total } = v;
      // A memory challenge has its own closing words (mobile/challengeWords.cjs).
      const own = v.activity === "memory" ? finishTitle(v, k.lang) : null;
      if (own) expect(app.text()).toContain(own);
      else expect(app.text().includes(w.goodTry)).toBe(correctCount * 2 < total);
      if (correctCount * 2 < total) {
        expect(app.text()).not.toMatch(PRAISE);
        expect(app.text()).not.toMatch(/You got \d|Jy het \d+ uit/);
        if (v.end) expect(app.text()).toContain(w.answered(total));
      }
      return tap([v.end?.stop, say(k, "Finish", "Klaar")].find((x) => x && canTap(x))!);
    }
    // The round says what it is about in the child's own language, not in official capitals.
    expect(onScreen()).toContain(await topicName(k, v.topic.id));
    const { help } = last.body;
    const right = v.topic.id !== k.topicId || k.knows({ read: k.read, helped: !!help });
    if (help && !right) {
      await tap(say(k, "Show me the answer", "Wys my die antwoord"));
      continue;
    }
    const q = help?.step === "twin" ? help.twin : v.current;
    expect(app.text()).toContain(q.prompt);
    const answer = help
      ? (await scriptedHelpAnswer(db, id, right))!.answer
      : await scriptedAnswer(db, id, v.index, right);
    if (q.type === "multiple_choice") await tap(q.choices[Number(answer)]);
    else await app.type(say(k, "Your answer", "Jou antwoord"), answer);
    await tap(say(k, "Check answer", "Kontroleer my antwoord"));
    const said = replyOf(/^practice\/[0-9a-f-]{36}\/(answer|help)$/)!.body;
    if (!said.help) expect(app.text().includes(say(k, "Well done!", "Mooi so!"))).toBe(right);
  }
  throw new Error("the round did not end");
}

/** Who had the welcome. */
const welcomed: string[] = [];
/** A new child's welcome (Grade 4 and up), tapped through to the home. */
async function welcome(k: Kid) {
  const w = WELCOME[k.lang];
  welcomed.push(k.name);
  await tap(say(k, "Choose Lion", "Kies Leeu"));
  for (const pick of [null, null, null, null, say(k, "Mathematics", "Wiskunde")]) {
    reads(k);
    if (pick) await tap(pick);
    await tap(w.next);
  }
  reads(k);
  await tap(w.go);
  if (replyOf(/^welcome\/first$/)!.body.first.kind === "checkup") await sitting(k);
  else await round(k);
  reads(k);
  // Whatever the first answers were: thanked, not praised.
  expect(app.text()).not.toMatch(PRAISE);
  await tap(w.skip);
  // The look around: what it points at is on the child's own home, under that name.
  const stops: string[] = [];
  while (!canTap(w.lookAround)) {
    reads(k);
    const heading = app.all().find((n) => n.props?.accessibilityRole === "header")!;
    stops.push(nameOf(heading));
    await tap(w.next);
  }
  reads(k);
  await tap(w.lookAround);
  expect(stops.length).toBeGreaterThan(2);
  const tiles = homeOf().destinations.map((d: Reply) => d.label.toLowerCase());
  for (const stop of stops) expect(tiles).toContain(stop.toLowerCase());
}

/** The home as the server sent it last: the website's own page (src/lib/home-view.ts). */
const homeOf = (): Reply => replyOf(/^home$/)!.body;
const out = (k: Kid) => say(k, "Log out", "Teken uit");
/** A destination's button, by the server's words for it. */
const tile = (id: string) => {
  const { destinations, words } = homeOf();
  const d = destinations.find((x: Reply) => x.id === id);
  // This build has no games, so its tile says so (mobile/sketchHome.cjs).
  const note = id === "world" ? words.soon : d.note;
  return note ? `${d.label}. ${note}` : d.label;
};
/** The home's invitation, by the topic's right name, and then what it opens. */
async function doesWhatIsOffered(k: Kid) {
  for (let n = 0; n < 2; n++) {
    reads(k);
    const { next, board, grades } = homeOf();
    const { kind, topicId = null, skillId = null } = next;
    k.offered.push({ day: today, kind, topicId, skillId });
    expect(app.text()).toContain(board.title);
    // LE1.08: Grades 1 to 3 see the subject's picture and name in place of the plan's topic line.
    if (grades === "young" && board.subject) expect(app.text()).toContain(board.subject.name);
    else expect(app.text()).toContain(board.line);
    if (kind === "none") break;
    // A look back is about older work in the whole subject, so no one topic is named.
    if (next.begin === "memory")
      expect(board.line).toContain(helpOfferFor(k.lang ? "af" : "en").lookBack.line(""));
    else if (grades !== "young") expect(board.line).toContain(await topicName(k, topicId));
    // One invitation, and an equally clear other choice (LE2.17).
    expect(names().filter((x) => x === `${board.action} →` || x === board.action)).toHaveLength(1);
    expect(names()).toContain(homeOf().somethingElse.name);
    await tap(board.action);
    if (kind === "topic") await round(k);
    else if (["checkup", "journey", "practice"].includes(kind)) await sitting(k);
    else throw new Error(`the home offered something this family does not know: ${kind}`);
    // A sitting ends at the home, as on the website: these children take its next one there.
    if (kind === "topic") break;
  }
  reads(k);
}

/** Back out of a subject's pages first, one at a time, as on the website. */
async function goHome(k: Kid) {
  while (canTap(say(k, "Back", "Terug"))) await tap(say(k, "Back", "Terug"));
  await tap(say(k, "Home", "Tuis"));
}
/** Opens a page of the home, keeps what it says, and goes back. */
async function page(k: Kid, key: string, ...path: string[]) {
  for (const x of path) {
    await tap(x);
    reads(k);
  }
  k.pages[`${key}${today}`] = { text: app.text(), buttons: names() };
  await goHome(k);
}
const readsProgress = (k: Kid) => page(k, "progress", tile("progress"));

/** The home: one invitation, one other choice and the six destinations; each opens its own page. */
async function everyButtonOfTheHome(k: Kid) {
  const { board, somethingElse, destinations, next, words } = homeOf();
  const choices = next.kind === "none" ? [board.action] : [board.action, somethingElse.name];
  const tiles = destinations.map((d: Reply) => tile(d.id));
  expect(names()).toEqual([out(k), ...choices, ...tiles]);
  expect(tiles).toHaveLength(6);
  // The old home's empty card and doors are gone (LE2-AC03).
  expect(app.text()).not.toMatch(/not connected|nie gekoppel|Upcoming school|Komende skool/i);
  for (const d of destinations) {
    await tap(tile(d.id));
    reads(k);
    expect(app.text()).not.toMatch(/Not connected yet|Nog nie gekoppel nie/);
    // Only the games are not here: the game is in test and preview builds. The tile says so.
    if (d.id !== "world") await goHome(k);
    else {
      expect(app.text()).toContain(words.later.world);
      await tap(words.close);
    }
  }
}

/** A test at school on the topic of the skill that rests. */
async function restingTest(k: Kid) {
  const title = say(k, "Big test", "Groot toets");
  // A week from now: always on the calendar's next week, whatever day the child looks.
  const date = new Date(Date.now() + 7 * DAY).toISOString().slice(0, 10);
  const input = { kind: "test" as const, title, date, subjectCode: "MATH", topicIds: [k.topicId] };
  await createEvent(db, state.parentId, k.id, input, { allowDraftContent: true });
  await page(k, "exams", tile("exams"));
  await page(k, "calendar", tile("calendar"), say(k, "Next week", "Volgende week"));
  if (k !== Palesa) return;
  await page(k, "choose", tile("exams"), "Mathematics");
  const decimals = inClass(await topicName(k, k.topicId));
  await page(k, "topic", tile("learn"), "Mathematics", decimals);
}
/** On the topic list, the class's own topic says so. */
const inClass = (title: string) => `${title}, In class now`;

// ─── The weeks ───

/** Who is on the sign-in screen, each time; and the day in the rest each child looked around. */
const listed: string[] = [];
const restLooked = new Map<Kid, number>();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  for (const { id, ...x } of await db.diagnosticSkill.findMany()) skills.set(id, x);
  const nameless = await db.topic.findMany({ where: { names: { none: { language: "af" } } } });
  untranslated.push(...new Set(nameless.map((t) => displayTitle(t.title))));
  // The friendly names of an English subject stay English ("Sounds and letters").
  const youngAf = topicNameFor({ gradeNumber: 2, language: "af" });
  untranslated.push(...new Set(nameless.map((t) => youngAf(t.title))));
  const every = await db.topic.findMany({ include: { names: true } });
  const called = every.flatMap((t) => [t.title, ...t.names.map((n) => n.title)]).map(displayTitle);
  for (const x of skills.values()) called.push(x.childName, x.childNameAf);
  for (const x of await db.objective.findMany({ select: { text: true } })) called.push(x.text);
  // The parts of a topic too (part-names.ts), also in the middle of a sentence.
  for (const kind of ["percent-of", "fraction-decimal-percent"])
    for (const language of ["en", "af"] as const) {
      const part = kindName(kind, language)!;
      called.push(part, part[0].toLowerCase() + part.slice(1));
    }
  // And the kind of question named at the end of a round (kind-names.ts).
  for (const language of ["en", "af"] as const) called.push(kindNameFor("percent-of", language)!);
  percentNames.push(...new Set(called.filter((x) => PERCENT.test(x))));
  untranslated.sort((a, b) => b.length - a.length);
  const switches = {
    // As in mobile-family-journey.db.test.ts: off by default, and refused in production.
    ...{ RETEACH_V44: "true", TEACHING_ENGINE: "true", INTELLIGENT_HOME: "true" },
    ...{ MOBILE_PARENT_AREA: "true", ALLOW_DRAFT_CONTENT: "true" },
    ...{ TEACHING_V45: "false", B51_SLICE1: "false", B51_TRANSFER: "false" },
  };
  for (const [name, on] of Object.entries(switches)) vi.stubEnv(name, on);
  resetConfigForTests();
  vi.useFakeTimers({ toFake: ["Date"], now: FIRST_DAY - DAY });

  // On the website: the account, the children, what the class does now, and a code for the phone.
  const parent = await db.user.create({
    data: { email: "screens-family@example.test", emailVerified: true },
  });
  state.parentId = parent.id;
  await giveAccountConsent(db, parent.id);
  for (const k of KIDS) {
    later(60);
    const language = k.lang ? "af" : "en";
    const speaks = { language, homeLanguage: language } as const;
    const about = {
      nickname: k.name,
      gradeNumber: k.grade,
      pin: k.pin,
      avatarKey: "lion",
    } as const;
    k.id = (await createChild(db, parent.id, { ...about, ...speaks, consent: true })).id;
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: k.skill } });
    Object.assign(k, { topicId: skill.topicId, skillId: skill.id });
    const opts = { gradeNumber: k.grade, homeLanguage: language, allowDraftContent: true } as const;
    expect(await setClassTopic(db, k.id, skill.topicId, opts)).toBe(true);
  }
  const code = await createLinkCode(
    db,
    parent.id,
    KIDS.map((k) => k.id),
  );
  if (!code.ok) throw new Error(code.reason);

  // On the phone: linked once, then a child signs in, does what is offered and signs out.
  const { default: MobileAccess } = loadScreen("MobileAccess.js");
  app = await render(React.createElement(MobileAccess, { base: BASE, fetcher: toTheServer }));
  await app.type("Linking code", code.code);
  await tap("Connect");
  for (let day = 1; day <= LAST_DAY; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue; // weekends off
    today = day;
    for (const [i, k] of KIDS.entries()) {
      if (k === Johan && day > 1) continue;
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + i * 45 * 60_000);
      vi.spyOn(Math, "random").mockImplementation(seededRng(1000 * (i + 1) + day));
      sent = [];
      listed.push(names().slice(1).join());
      await tap(k.name);
      await app.type("PIN", k.pin);
      await tap(names().find((n) => /^(Sign in|Meld aan)$/.test(n))!);
      if (canTap(say(k, "Choose Lion", "Kies Leeu"))) await welcome(k);
      if (day === 1) {
        await readsProgress(k);
        await everyButtonOfTheHome(k);
      }
      if (day === 3 && k === Mieke) await opensEnglish(k);
      const asked = askedOn(k)[0];
      if (asked && !restLooked.has(k) && day > asked + 1) {
        restLooked.set(k, day);
        await restingTest(k);
        await readsProgress(k);
      }
      await doesWhatIsOffered(k);
      if (day === 12 || day === LAST_DAY) await readsProgress(k);
      await tap(out(k));
    }
  }
  for (let day = LAST_DAY + 1; day <= RESTED_UNTIL; day++) {
    if (day % 7 === 6 || day % 7 === 0) continue;
    today = day;
    for (const [i, k] of [Mieke, Palesa].entries()) {
      vi.setSystemTime(FIRST_DAY + (day - 1) * DAY + i * 45 * 60_000);
      vi.spyOn(Math, "random").mockImplementation(seededRng(1000 * (i + 1) + day));
      sent = [];
      await tap(k.name);
      await app.type("PIN", k.pin);
      await tap(names().find((n) => /^(Sign in|Meld aan)$/.test(n))!);
      await doesWhatIsOffered(k);
      await tap(out(k));
    }
  }
}, 900_000);
afterAll(async () => {
  await app?.close();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.$disconnect();
});

/** Mieke's English lesson at school: English inside, her own language around it. */
async function opensEnglish(k: Kid) {
  await tap(tile("learn"));
  reads(k);
  // The tiles use the subjects' official names.
  const official = await db.subject.findMany({
    where: { code: { in: ["LS", "MATH"] } },
    include: { names: { where: { language: "af" } } },
  });
  for (const s of official) expect(app.text()).toContain(s.names[0].name);
  await tap("English First Additional Language");
  reads(k);
  const lesson = await db.topic.findFirstOrThrow({
    where: {
      ...{ subject: { code: "ENGFAL" }, grade: { number: k.grade } },
      objectives: { some: { questions: { some: { source: "authored" } } } },
    },
    include: { term: true, objectives: true },
    orderBy: { code: "asc" },
  });
  // The class's own term stands open already.
  if (!canTap(named(k)(lesson.title))) await tap(`Kwartaal ${lesson.term.number}`);
  reads(k, { inEnglish: true });
  await tap(named(k)(lesson.title));
  reads(k, { inEnglish: true, work: lesson.objectives });
  await tap("Begin oefen");
  reads(k, { inEnglish: true });
  k.pages.english = { text: app.text(), buttons: names() };
  await tap("Maak oefening toe");
  await goHome(k);
}

// ─── What the children read ───

const askedOn = (k: Kid) =>
  k.ends.filter((e) => e.said.includes(TUTOR[k.lang].finishedGrownUp)).map((e) => e.day);
/** "I can do this on my own", in any of the app's words for it at the end of a sitting. */
const alone = (k: Kid) => {
  const w = TUTOR[k.lang];
  return k.ends.filter(
    (e) => e.said.includes(w.finishedAlone) || e.said.includes(w.improvedAlone("").slice(0, 28)),
  );
};
/** Nothing right alone on any day: no last screen says "Great work!", the grown-up days included. */
function onlyTried(k: Kid) {
  expect(k.ends.length).toBeGreaterThan(3);
  expect(askedOn(k).length).toBeGreaterThan(0);
  for (const e of k.ends) {
    expect(e.said).not.toContain(TUTOR[k.lang].greatWork);
    expect(e.said).toContain(TUTOR[k.lang].goodTry);
  }
}
/** What My Progress says beside the child's own hard skill. */
const besideSkill = (k: Kid, day: number) => {
  const lines = k.pages[`progress${day}`].text.split("\n").filter(Boolean);
  return lines[lines.indexOf(skillName(k, k.skillId)) + 1];
};
it("the first day: nothing is said about anyone, and the sign-in screen keeps its order", () => {
  for (const k of KIDS) {
    const { text, buttons } = k.pages.progress1;
    expect(text).toContain(
      say(
        k,
        "Nothing to show yet. Choose something to try.",
        "Nog niks om te wys nie. Kies iets om te probeer.",
      ),
    );
    expect(buttons.some((b) => b.startsWith(PLAN[k.lang].exams.practise))).toBe(false);
  }
  expect(new Set(listed)).toEqual(new Set(["Mieke,Palesa,Naledi,Johan"]));
});

it("the welcome is for Grade 4 and up, once, in the child's own language", () => {
  expect(welcomed).toEqual(["Palesa", "Naledi", "Johan"]);
});

describe("Mieke, Grade 2, in Afrikaans: right only with help", () => {
  it("reads both explanations, and is never told she can do it on her own", () => {
    expect(Mieke.taught.slice(0, 2).map((t) => t.explanation)).toEqual([1, 2]);
    // She really was right with help on the screen, and never without it.
    const right = Mieke.answered.filter((a) => a.right);
    expect(right.length).toBeGreaterThan(0);
    expect(right.every((a) => a.helped)).toBe(true);
    expect(alone(Mieke)).toEqual([]);
    for (const day of [restLooked.get(Mieke)!, 12, LAST_DAY])
      expect(besideSkill(Mieke, day)).toBe("✎ Ek leer dit nog");
    onlyTried(Mieke);
  });

  it("her English lesson is in English, with her own language around it", () => {
    const { text, buttons } = Mieke.pages.english;
    expect(text).toMatch(ENGLISH);
    expect(text).toContain("Prototipe");
    expect(buttons).toContain("Maak oefening toe");
  });
});

/** From the day after a grown-up was asked, for the approved 14 days. */
function restsOnTheScreens(k: Kid) {
  const [asked] = askedOn(k);
  expect(k.taught.filter((t) => t.day <= asked).map((t) => t.explanation)).toEqual([1, 2]);
  const resting = (day: number) => day > asked && day < asked + 14;
  const offers = k.offered.filter((o) => resting(o.day));
  expect(offers.length).toBeGreaterThan(5);
  // No lesson or practice on it is offered.
  expect(offers.filter((o) => o.skillId === k.skillId)).toEqual([]);
  expect(offers.filter((o) => o.kind === "topic" && o.topicId === k.topicId)).toEqual([]);
  expect(k.taught.filter((t) => resting(t.day))).toEqual([]);
  // After the rest it is taught again.
  expect(k.taught.some((t) => t.day >= asked + 14)).toBe(true);
  // My Progress says that it rests, in place of the button to practise it.
  const lines = k.pages[`progress${restLooked.get(k)!}`].text.split("\n").filter(Boolean);
  const { resting: line } = childProgressMessagesFor(k.lang ? "af" : "en");
  expect(lines[lines.indexOf(skillName(k, k.skillId)) + 2]).toBe(line);
  const practise = `${PLAN[k.lang].exams.practise}: ${skillName(k, k.skillId)}`;
  expect(k.pages[`progress${restLooked.get(k)!}`].buttons).not.toContain(practise);
  // At the end: the button is back, unless a grown-up was asked again and it rests once more.
  const again = askedOn(k).some((d) => d < LAST_DAY && LAST_DAY < d + 14);
  expect(k.pages[`progress${LAST_DAY}`].text.includes(line)).toBe(again);
  expect(k.pages[`progress${LAST_DAY}`].buttons.includes(practise)).toBe(!again);
  // Her test at school is on both pages, without a practice test on the resting work.
  const day = restLooked.get(k)!;
  expect(resting(day)).toBe(true);
  for (const name of ["exams", "calendar"]) {
    const { text, buttons } = k.pages[`${name}${day}`];
    expect(text).toContain(say(k, "Big test", "Groot toets"));
    expect(buttons).not.toContain(PLAN[k.lang].test.start);
  }
}

it("Mieke's screens let the skill rest after a grown-up is asked", () => restsOnTheScreens(Mieke));

describe("Palesa, Grade 6: does not get there on the app's teaching", () => {
  it("her screens let the skill rest after a grown-up is asked", () => restsOnTheScreens(Palesa));

  // What its own page offers then was decided on 26 December 2026 (#95, #98; FD-0099).
  it("the resting topic is not on the list for a test, and its own page offers no lesson or teaching practice on the resting skill", () => {
    const day = restLooked.get(Palesa)!;
    const choose = Palesa.pages[`choose${day}`].buttons;
    expect(choose).toContain("Common fractions");
    expect(choose).not.toContain("Decimal fractions");
    const { text, buttons } = Palesa.pages[`topic${day}`];
    const { card, finishedGrownUp } = TUTOR[0];
    expect(text).toContain(`${skillName(Palesa, Palesa.skillId)}\n${finishedGrownUp}`);
    for (const x of [card.start, card.resume, card.ready, card.practiseMore])
      expect(buttons.filter((b) => b.startsWith(x))).toEqual([]);
  });

  it("is never told she can do it on her own, beside work where that is true", () => {
    expect(Palesa.answered.some((a) => a.right)).toBe(false);
    expect(alone(Palesa)).toEqual([]);
    onlyTried(Palesa);
    expect(besideSkill(Palesa, 12)).toBe("✎ I'm still learning this");
    expect(besideSkill(Palesa, LAST_DAY)).toBe("✎ I'm still learning this");
    expect(Palesa.pages[`progress${LAST_DAY}`].text).toContain("★ I can do this on my own");
  });
});

describe("Naledi, Grade 7: understands after the first explanation", () => {
  it("'on your own' comes only after days without help, and 'you can do this' at the last check", () => {
    expect(Naledi.taught.map((t) => t.explanation)).toEqual([1]);
    const [lesson] = Naledi.ends;
    expect(lesson).toMatchObject({ lesson: true, allRight: true });
    // All right straight after the lesson, and the screen claims nothing yet.
    expect(alone(Naledi)).not.toContain(lesson);
    const said = alone(Naledi);
    expect(said.length).toBe(3);
    for (const e of said) expect(e).toMatchObject({ lesson: false, allRight: true });
    const done = Naledi.ends.filter((e) => e.said.includes(TUTOR[0].finishedAlone));
    expect(done).toEqual([Naledi.ends.at(-1)]);
    // A week and then two more weeks apart.
    const [first, week, last] = said.map((e) => e.day);
    expect(week - first).toBeGreaterThanOrEqual(7);
    expect(last - week).toBeGreaterThanOrEqual(14);
  });

  it("My Progress says 'still learning' until then", () => {
    expect(besideSkill(Naledi, 12)).toBe("✎ I'm still learning this");
    expect(besideSkill(Naledi, LAST_DAY)).toBe("★ I can do this on my own");
  });
});
