/**
 * One App content compatibility (FD-0075, founder, 23 December 2026).
 *
 * The website and the phone app are built from ONE commit. This test proves, at that commit, that
 * what the phone app carries inside its bundle (the reviewed reading snapshots and the local
 * preview samples in mobile/*.json) is exactly what the backend really serves, and that the web
 * practice screen reads the very same served content. It replaces the old cross-branch check
 * against the retired learners-mobile-development branch (docs/mobile/oneapp-content-compatibility.md).
 *
 *  1. A throwaway database is seeded through the real importer (seedCurriculum: every file in
 *     data/questions), then the founder approval batch runs, as in the release candidate.
 *  2. Every bundled question is looked up with the real practice eligibility query
 *     (questionsForTopics, drafts OFF), put in a real practice round (createSession, which uses
 *     the real projection tapVariant), and read back through the real phone route
 *     (GET /api/mobile/v1/practice/[sessionId]) and the function the web practice page renders
 *     from (practiceView). Phone and web must agree exactly; both must equal the bundled text
 *     field by field (passage title and text, prompt, format, options, hint).
 *  3. The phone's own renderer modules must pick each bundled question up from the served
 *     payload, and must NOT pick up the questions a snapshot holds back.
 *  4. Missing (bundled but not served), stale (served differently) and extra (served on a
 *     reviewed passage but not listed in its snapshot) items fail.
 *  5. No answer keys or marking data in the bundle or in the phone payloads.
 *  6. Life Skills: the seven approved safety corrections are served exactly as approved, to the
 *     phone and the web, and marked right through the phone route; the superseded originals
 *     are never served (drafts on or off); held questions on the hold list are never served.
 *
 * Disposable test database only (TEST_DATABASE_URL). No secrets, no hosted database.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, allowDraft: false }));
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
      isProduction: false,
      allowDraftContent: state.allowDraft,
    }),
  };
});

import { GET as phoneView } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as phoneAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as phoneStart } from "@/app/api/mobile/v1/practice/route";
import { applyFounderApproval, FOUNDER_PHRASE, holdList } from "@/curriculum/approval";
import { seedCurriculum, seedDemoAdmin } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { getConfig } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";
import {
  createSession,
  practiceView,
  questionsForTopics,
  scriptedAnswer,
  tapVariant,
  type PracticeQuestion,
} from "@/practice/session";

type Lang = "en" | "af";
type Option = { key: string; text: string };
type BundledQuestion = { id: string; format?: string; prompt: string };
type Entry = {
  passageId?: string;
  source: string;
  key: string;
  language: Lang;
  title: string;
  text: string;
  questions: BundledQuestion[];
  held?: BundledQuestion[];
  written?: BundledQuestion[];
  writtenQuestions?: BundledQuestion[];
};
type Fixture = {
  id: string;
  source: string;
  key: string;
  language: Lang;
  format?: string;
  prompt: string;
  options?: Option[];
  hint?: string;
  readingOnly?: boolean;
};
type Served = {
  type: string;
  prompt: string;
  tap: {
    format: string;
    prompt: string;
    passage?: { title: string; text: string };
    options: (Option & { emoji?: string })[];
    hint: string;
  } | null;
};

// ---------------------------------------------------------------------------------------------
// What the phone app bundles, loaded with the app's own modules from this same checkout.
// ---------------------------------------------------------------------------------------------
const MOBILE = resolve("mobile");
const requireMobile = createRequire(resolve(MOBILE, "package.json"));
const json = <T>(file: string): T => JSON.parse(readFileSync(join(MOBILE, file), "utf8")) as T;
const { readingLayout } = requireMobile("./readingPassage.cjs");
const { storyEntries, storyEntryForQuestion } = requireMobile("./storyPresentation.cjs");
const { dramaEntries, dramaForQuestion } = requireMobile("./dramaPresentation.cjs");
const { informationEntries, informationForQuestion } = requireMobile(
  "./informationPresentation.cjs",
);
const { instructionEntries, instructionsForQuestion } = requireMobile(
  "./instructionsPresentation.cjs",
);

const FLAGS = {
  allowDrama: true,
  allowStory: true,
  allowIllustration: true,
  allowDiary: true,
  allowPoetry: true,
  allowNewspaper: true,
  newspaperAssetsReady: true,
  allowInformation: true,
  informationAssetsReady: true,
  allowInstructions: true,
};

/** Reading registries the renderer matches against, by the layout flag each one sets. */
const REGISTRIES: [genre: string, entries: Entry[]][] = [
  ["story", storyEntries],
  ["drama", dramaEntries],
  ["diary", json<Entry[]>("diaryReview.json")],
  ["poetry", json<Entry[]>("poetryReview.json")],
  ["newspaper", json<Entry[]>("newspaperReview.json")],
  ["information", informationEntries],
  ["instructions", instructionEntries],
  ["illustration", json<Entry[]>("storyIllustrationRegistry.json")],
];
/** Explicit stored-text alternatives (BMR3/BMR6): used for the listed question ids only. */
const variants = json<{ story: Entry[]; drama: Entry[] }>("bmr3ReadingVariants.json");
variants.story = [...variants.story, ...json<Entry[]>("bmr6StoredStoryVariants.json")];
/** The renderer's hold-back check for each registry that lists held questions. */
const HOLD_DISPATCH: Record<string, (q: unknown) => unknown> = {
  story: (q) => storyEntryForQuestion(q, true),
  drama: (q) => dramaForQuestion(q, true),
  information: (q) => informationForQuestion(q, true, true),
  instructions: (q) => instructionsForQuestion(q, true),
};

/** Local preview samples (development screens) that show a bank question with its options. */
const FIXTURE_FILES = [
  "diaryPreviewFixtures.json",
  "poetryPreviewFixtures.json",
  "newspaperPreviewFixtures.json",
  "informationPreviewFixtures.json",
  "instructionsPreviewFixtures.json",
];

/**
 * Every JSON file in mobile/ is either checked here or listed with the reason it is not bank
 * content, so a new bundled content file cannot slip past this test unnoticed.
 */
const CHECKED_FILES = new Set([
  "story-enghl.json",
  "story-engfal.json",
  "story-afrhl.json",
  "story-afrfal.json",
  "drama-enghl.json",
  "drama-engfal.json",
  "drama-afrhl.json",
  "drama-afrfal.json",
  "information-enghl.json",
  "information-engfal.json",
  "information-afrhl.json",
  "information-afrfal.json",
  "informationReview.json",
  "instructionsReview.json",
  "diaryReview.json",
  "poetryReview.json",
  "newspaperReview.json",
  "storyIllustrationRegistry.json",
  "bmr3ReadingVariants.json",
  "bmr6StoredStoryVariants.json",
  "lessonFixture.json",
  ...FIXTURE_FILES,
]);
const NOT_BANK_CONTENT: Record<string, string> = {
  "app.json": "Expo app settings",
  "eas.json": "Expo build settings",
  "package.json": "dependencies",
  "package-lock.json": "dependencies",
  "pizzaShopPreviewPayload.json": "frozen development preview stub (no bank content)",
  "wraggies-dashboard-baseline.json": "visual approval record (file hashes, no learner text)",
  "storyReview.json": "historical review record read only by mobile tests, not required by the app",
  "dramaReview.json": "historical review record read only by mobile tests, not required by the app",
  "assets/reading/newspaper/illustration-manifest.json":
    "newspaper picture list (passage ids and titles, file names; no questions); leak-scanned",
  "assets/mascots/inventory.json": "mascot picture list (file names and hashes); leak-scanned",
  "sketchIcons.json": "drawn icons of the learner home (line shapes only); leak-scanned",
};
/** Bundled picture lists: not bank content, but scanned for answer keys like the rest. */
const PICTURE_LISTS = [
  "assets/reading/newspaper/illustration-manifest.json",
  "assets/mascots/inventory.json",
  "sketchIcons.json",
];

/** Keys that would give an answer or the marking away (union of the existing no-leak rules). */
const SECRET_KEYS = [
  "answer",
  "mark",
  "facts",
  "correctAnswer",
  "workedStep",
  "tutor",
  "plan",
  "memo",
  "accept",
  "points",
  "mixUps",
  "mixUpText",
  "why",
  "model",
];
function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keys(x, out);
    }
  return out;
}
function strings(v: unknown, out = new Set<string>()): Set<string> {
  if (typeof v === "string") out.add(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}
const canon = (v: unknown): string =>
  Array.isArray(v)
    ? "[" + v.map(canon).join(",") + "]"
    : v && typeof v === "object"
      ? "{" +
        Object.keys(v)
          .sort()
          .map((k) => JSON.stringify(k) + ":" + canon((v as Record<string, unknown>)[k]))
          .join(",") +
        "}"
      : JSON.stringify(v);
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** "data/questions/enghl/grade6-written.json" -> subject ENGHL, grade 6. */
function sourceOf(path: string) {
  const m = /^data\/questions\/([a-z]+)\/grade([1-7])(-written)?\.json$/.exec(path);
  if (!m) throw Error("Unexpected bundled source " + path);
  return { subject: m[1].toUpperCase(), grade: Number(m[2]) };
}

/** Every bundled question that the phone shows next to a passage, with the entry it uses. */
type Case = { genre: string; entry: Entry; q: BundledQuestion };
const cases: Case[] = REGISTRIES.flatMap(([genre, entries]) =>
  entries.flatMap((entry) =>
    entry.questions.map((q) => {
      const alt = ((variants as Record<string, Entry[]>)[genre] || []).find(
        (e) => e.passageId === entry.passageId && e.questions.some((x) => x.id === q.id),
      );
      return { genre, entry: alt || entry, q: alt?.questions.find((x) => x.id === q.id) || q };
    }),
  ),
);
const fixtures: Fixture[] = FIXTURE_FILES.flatMap((f) => json<Fixture[]>(f));
/** Questions a snapshot lists but the phone does not show with the new layout. */
const heldCases = REGISTRIES.flatMap(([genre, entries]) =>
  entries.flatMap((entry) => [
    ...(entry.held || []).map((q) => ({ genre, entry, q, written: false })),
    ...[...(entry.written || []), ...(entry.writtenQuestions || [])].map((q) => ({
      genre,
      entry,
      q,
      written: true,
    })),
  ]),
);

// ---------------------------------------------------------------------------------------------
// Life Skills safety corrections (founder, 22 December 2026; commits 32fcf35, 41d14bc, 72b0304).
// Each pair: original id (superseded, must never be served) -> correction (approved, served).
// The fingerprint is of the whole approved question as in the bank file; an approved question is
// never reworded (a change needs a new id), so any difference here is a lost correction.
// ---------------------------------------------------------------------------------------------
const LS_CORRECTIONS: Record<string, { by: string; sha256: string }> = {
  "LS-G1-T4-03-04-Q3": {
    by: "LS-G1-T4-03-04-Q3v2",
    sha256: "916a1cf9e07432aa4ecee6b24c68c852feb3e49663b893bf27dada48dcad7ccf",
  },
  "LS-G1-T2-04-04-Q3": {
    by: "LS-G1-T2-04-04-Q3v2",
    sha256: "a7715449e547f2659fa31bdb9ad99b8d11a0655e6b435fcb090d457a4708af28",
  },
  "LS-G1-T2-04-04-Q5": {
    by: "LS-G1-T2-04-04-Q5v2",
    sha256: "8f59991c554626da80b506f5cad978d88f1d02f1c1bf1f6ee5eb95c27aa6810b",
  },
  "LS-G2-T1-04-02-Q1": {
    by: "LS-G2-T1-04-02-Q1v2",
    sha256: "8e95586a30b0d6c1c8ead45c3319bf1fd483108d91dde5d3e316411cfe546c8a",
  },
  "LS-G2-T1-04-02-Q2": {
    by: "LS-G2-T1-04-02-Q2v2",
    sha256: "abd6b714ac51df2993af7521372b37bd7f92b1538721eebf1aa5df3da8605182",
  },
  "LS-G2-T1-04-02-Q7": {
    by: "LS-G2-T1-04-02-Q7v2",
    sha256: "86a62560c35ce582cd201dce3246b6acd82ba55408122ee01c469550b3da7ee9",
  },
  "LS-G3-T3-01-05-Q3": {
    by: "LS-G3-T3-01-05-Q3v2",
    sha256: "d01c5f91dedc284bfe28fa2e57806db2292e555aeb8faee52252e687b48826fc",
  },
};
type BankQuestion = {
  id: string;
  format: string;
  passage?: string;
  answer: string | string[];
  en: { prompt: string; options?: Record<string, string>; hint?: string };
  af: { prompt: string; options?: Record<string, string>; hint?: string };
};
type BankFile = { questions: BankQuestion[]; superseded?: { id: string; by: string }[] };
const lsFiles = readdirSync("data/questions/ls")
  .filter((f) => /^grade[1-7]\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(join("data/questions/ls", f), "utf8")) as BankFile);
const lsBank = new Map(lsFiles.flatMap((f) => f.questions.map((q) => [q.id, q] as const)));

// ---------------------------------------------------------------------------------------------
// Database, synthetic learners and the real routes.
// ---------------------------------------------------------------------------------------------
const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const admin = await seedDemoAdmin(db, {
    isProduction: false,
    authSecret: getConfig().authSecret,
  });
  await applyFounderApproval(db, admin.id, { confirm: FOUNDER_PHRASE });
}, 600_000);
afterAll(() => db.$disconnect());

let made = 0;
const children = new Map<
  string,
  Promise<{ id: string; token: string; grade: number; language: Lang }>
>();
/** One synthetic phone child per grade and language (made-up data only). */
function phoneChild(grade: number, language: Lang) {
  const k = grade + language;
  if (!children.has(k))
    children.set(
      k,
      (async () => {
        const parent = await db.user.create({
          data: { email: `oneapp-${++made}@example.com`, emailVerified: true },
        });
        await giveAccountConsent(db, parent.id);
        const child = await createChild(db, parent.id, {
          nickname: "Lindi",
          gradeNumber: grade,
          avatarKey: "lion",
          language,
          homeLanguage: language,
          pin: "1234",
          consent: true,
        });
        const { token: device } = await createFamilyDevice(db, parent.id);
        const login = await childLogin(db, device, child.id, "1234");
        if (!login.ok) throw Error("Synthetic login failed");
        return { id: child.id, token: login.sessionToken, grade, language };
      })(),
    );
  return children.get(k)!;
}
const get = (token: string) =>
  new Request("https://example.test", { headers: { authorization: "Bearer " + token } });
const post = (token: string, body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const params = (sessionId: string) => ({ params: Promise.resolve({ sessionId }) });

type Row = {
  id: string;
  authoredKey: string | null;
  status: string;
  content: unknown;
  objective: { topicId: string; topic: { grade: { number: number }; subject: { code: string } } };
};
async function rowsFor(ids: string[]) {
  const rows = (await db.question.findMany({
    where: { authoredKey: { in: ids } },
    select: {
      id: true,
      authoredKey: true,
      status: true,
      content: true,
      objective: {
        select: {
          topicId: true,
          topic: {
            select: { grade: { select: { number: true } }, subject: { select: { code: true } } },
          },
        },
      },
    },
  })) as Row[];
  return new Map(rows.map((r) => [r.authoredKey!, r]));
}

/**
 * What the phone and the web are served for each question: one real practice round per question
 * (drafts as configured), read through the phone route and through practiceView (web page).
 * Questions the eligibility query does not offer come back as "not served".
 */
async function serve(ids: string[], language: (id: string) => Lang) {
  const rows = await rowsFor(ids);
  const out = new Map<string, Served | "not in database" | "not served">();
  const problems: string[] = [];
  const offered = new Map<string, PracticeQuestion[]>();
  for (const id of ids) {
    const row = rows.get(id);
    if (!row) {
      out.set(id, "not in database");
      continue;
    }
    const kid = await phoneChild(row.objective.topic.grade.number, language(id));
    const learner = { id: kid.id, gradeNumber: kid.grade, language: kid.language };
    const k = kid.grade + kid.language + row.objective.topicId;
    if (!offered.has(k))
      offered.set(
        k,
        await questionsForTopics(db, learner, [row.objective.topicId], state.allowDraft),
      );
    const q = offered.get(k)!.find((x) => x.id === row.id);
    if (!q) {
      out.set(id, "not served");
      continue;
    }
    const sessionId = await createSession(db, learner, row.objective.topicId, [q], {
      size: 1,
      activity: "round",
      inOrder: true,
      allowDraftContent: state.allowDraft,
    });
    const res = await phoneView(get(kid.token), params(sessionId!));
    if (res.status !== 200) throw Error(id + ": phone route answered " + res.status);
    const body = await res.json();
    const leaked = SECRET_KEYS.filter((s) => keys(body).has(s));
    if (leaked.length) problems.push(id + ": phone payload carries " + leaked.join(", "));
    const web = JSON.parse(JSON.stringify(await practiceView(db, kid.id, sessionId!)));
    if (canon(web.current) !== canon(body.current))
      problems.push(id + ": web practiceView and phone route differ");
    out.set(id, body.current as Served);
  }
  return { out, problems };
}

const optionText = (o: Option[]) =>
  [...o].sort((a, b) => a.key.localeCompare(b.key)).map((x) => x.key + "=" + x.text);

describe("One App content compatibility (one commit: what the phone bundles = what is served)", () => {
  it("every JSON file the phone app carries is checked here or is not bank content", () => {
    const files = (readdirSync(MOBILE, { recursive: true }) as string[])
      .filter((f) => f.endsWith(".json"))
      .filter((f) => !/(^|\/)(node_modules|tests?|__tests__|dist|\.expo)\//.test(f));
    const unknown = files.filter((f) => !CHECKED_FILES.has(f) && !(f in NOT_BANK_CONTENT));
    expect(unknown, "classify new bundled JSON files in this test").toEqual([]);
    for (const f of CHECKED_FILES) expect(files, f).toContain(f);
    expect(cases.length).toBeGreaterThan(2000);
    expect(fixtures.length).toBeGreaterThan(100);
  });

  it("the bundle carries no answer keys, marking data or worked explanations", async () => {
    const bundled = [...CHECKED_FILES, ...PICTURE_LISTS].map((f) => json<unknown>(f));
    const leaked = SECRET_KEYS.filter((k) => keys(bundled).has(k));
    expect(leaked, "secret keys in the phone bundle").toEqual([]);
    // No bank explanation ("why") of a bundled question appears anywhere in the bundle.
    const texts = strings(bundled);
    const ids = [...new Set([...cases.map((c) => c.q.id), ...fixtures.map((f) => f.id)])];
    const rows = await rowsFor(ids);
    type Stored = Record<
      string,
      { why?: string; model?: string; prompt?: string; options?: Record<string, string> }
    > & { passageText?: Record<string, { title: string; text: string }> };
    // Some items explain with a sentence the child is shown anyway (a read-aloud sentence, or
    // another question's true/false statement): that is not a leak, so learner-visible text of
    // the bundled questions is set aside first.
    const visible = new Set<string | undefined>();
    for (const row of rows.values()) {
      const c = row.content as Stored;
      for (const lang of ["en", "af"])
        for (const t of [
          c[lang]?.prompt,
          ...Object.values(c[lang]?.options ?? {}),
          c.passageText?.[lang]?.title,
          c.passageText?.[lang]?.text,
        ])
          visible.add(t);
    }
    const found: string[] = [];
    for (const [id, row] of rows) {
      const c = row.content as Stored;
      for (const lang of ["en", "af"])
        for (const secret of [c[lang]?.why, c[lang]?.model])
          if (secret && !visible.has(secret) && texts.has(secret)) found.push(id + " " + lang);
    }
    expect(found, "answer explanations copied into the bundle").toEqual([]);
  }, 60_000);

  it("every bundled reading question is served (drafts off) exactly as bundled, to the phone and the web, and the phone renderer picks it up", async () => {
    state.allowDraft = false;
    const language = new Map(cases.map((c) => [c.q.id, c.entry.language]));
    const ids = [...language.keys()];
    const { out, problems } = await serve(ids, (id) => language.get(id)!);
    const failures = [...problems];
    for (const c of cases) {
      const s = out.get(c.q.id)!;
      const where = c.genre + " " + c.entry.source + " " + c.entry.key + " " + c.q.id;
      if (typeof s === "string") {
        failures.push(where + ": missing (" + s + ")");
        continue;
      }
      if (s.type !== "tap" || !s.tap) {
        failures.push(where + ": stale (not served as a tap question)");
        continue;
      }
      if (s.prompt !== c.q.prompt || s.tap.prompt !== c.q.prompt)
        failures.push(where + ": stale prompt (served " + JSON.stringify(s.prompt) + ")");
      if (c.q.format && s.tap.format !== c.q.format)
        failures.push(where + ": stale format (served " + s.tap.format + ")");
      if (s.tap.passage?.title !== c.entry.title || s.tap.passage?.text !== c.entry.text)
        failures.push(where + ": stale passage title or text");
      const layout = readingLayout(s, FLAGS);
      const flag = c.genre === "illustration" ? "illustration" : c.genre;
      if (!layout || !layout[flag])
        failures.push(where + ": the phone renderer does not pick up the served question");
    }
    console.log(
      "One App reading:",
      cases.length,
      "bundled associations,",
      ids.length,
      "distinct questions served through the phone route and practiceView;",
      failures.length,
      "failures",
    );
    if (failures.length) console.log(failures.slice(0, 40).join("\n"));
    expect(failures).toEqual([]);
  }, 600_000);

  it("every bundled preview sample (prompt, options, hint) is served exactly as bundled", async () => {
    state.allowDraft = false;
    const tap = fixtures.filter((f) => !f.readingOnly);
    const { out, problems } = await serve(
      tap.map((f) => f.id),
      (id) => tap.find((f) => f.id === id)!.language,
    );
    const failures = [...problems];
    for (const f of tap) {
      const s = out.get(f.id)!;
      const where = f.source + " " + f.id;
      if (typeof s === "string" || !s.tap) {
        failures.push(where + ": missing (" + (typeof s === "string" ? s : "not tap") + ")");
        continue;
      }
      if (s.prompt !== f.prompt) failures.push(where + ": stale prompt");
      if (f.format && s.tap.format !== f.format) failures.push(where + ": stale format");
      if (canon(optionText(s.tap.options)) !== canon(optionText(f.options || [])))
        failures.push(where + ": stale options");
      if ((f.hint ?? "") !== s.tap.hint) failures.push(where + ": stale hint");
    }
    console.log(
      "One App preview samples:",
      tap.length,
      "served and compared;",
      failures.length,
      "failures",
    );
    if (failures.length) console.log(failures.slice(0, 40).join("\n"));
    expect(failures).toEqual([]);
  }, 300_000);

  it("held and written questions on bundled passages exist with the same wording, and the phone renderer keeps them back", async () => {
    const reading = fixtures.filter((f) => f.readingOnly);
    const all = [...heldCases.map((h) => h.q), ...reading];
    const rows = await rowsFor([...new Set(all.map((q) => q.id))]);
    const failures: string[] = [];
    let dispatched = 0;
    for (const h of [...heldCases, ...reading.map((q) => ({ genre: "", entry: q, q }))]) {
      const row = rows.get(h.q.id);
      const where = h.entry.source + " " + h.q.id;
      if (!row || row.status === "retired") {
        failures.push(where + ": missing or retired");
        continue;
      }
      const c = row.content as Record<string, { prompt?: string }>;
      const prompt = (c[h.entry.language] ?? c.en)?.prompt;
      // Some hold lists give only the id and the reason; a listed prompt must match.
      if (h.q.prompt !== undefined && prompt !== h.q.prompt)
        failures.push(where + ": stale prompt");
      const dispatch = HOLD_DISPATCH[h.genre];
      // A held tap question whose genre has no hold-back check here would be checked for wording
      // only; written questions never reach the tap renderer.
      if ("written" in h && !h.written && !dispatch && !h.entry.source.endsWith("-written.json"))
        failures.push(where + ": held, but this genre has no hold-back check in this test");
      if (dispatch && !h.entry.source.endsWith("-written.json")) {
        // What the server would really send for this held question (the real projection).
        const v = tapVariant(h.q.id, row.content, h.entry.language, Math.random);
        if (dispatch({ type: v.type, prompt: v.prompt, tap: v.tap })) {
          failures.push(where + ": held, but the phone renderer picks it up");
        }
        dispatched++;
      }
    }
    expect(heldCases.length).toBeGreaterThan(150);
    expect(dispatched).toBeGreaterThan(50);
    if (failures.length) console.log(failures.slice(0, 40).join("\n"));
    expect(failures).toEqual([]);
  }, 120_000);

  it("no extra questions: a reviewed passage that lists its held questions lists every served question on it", async () => {
    const complete = REGISTRIES.flatMap(([, entries]) => entries).filter((e) =>
      Array.isArray(e.held),
    );
    const listed = (e: Entry) => new Set([...e.questions, ...(e.held || [])].map((q) => q.id));
    const rows = (await db.question.findMany({
      where: { status: { not: "retired" }, source: "authored" },
      select: {
        authoredKey: true,
        content: true,
        objective: {
          select: {
            topic: {
              select: { grade: { select: { number: true } }, subject: { select: { code: true } } },
            },
          },
        },
      },
    })) as Pick<Row, "authoredKey" | "content" | "objective">[];
    const byPassage = new Map<string, string[]>();
    for (const r of rows) {
      const passage = (r.content as { passage?: string }).passage;
      if (!passage) continue;
      const k =
        r.objective.topic.subject.code + "/" + r.objective.topic.grade.number + "/" + passage;
      byPassage.set(k, [...(byPassage.get(k) || []), r.authoredKey!]);
    }
    const extra: string[] = [];
    for (const e of complete) {
      const { subject, grade } = sourceOf(e.source);
      const known = listed(e);
      for (const id of byPassage.get(subject + "/" + grade + "/" + e.key) || [])
        if (!known.has(id))
          extra.push(e.source + " " + e.key + ": " + id + " is served but not in the snapshot");
    }
    expect(complete.length).toBeGreaterThan(400);
    expect(extra).toEqual([]);
  }, 60_000);

  it("the web practice page and the phone route read the same server function", () => {
    // The web page renders practiceView; the phone route is mobilePracticeView, which returns
    // practiceView. Both start rounds with startOwnPractice, which calls startPractice (#98). If either stops doing so, this fails and
    // the consumption check above must be extended to the new path.
    const page = readFileSync("src/app/kids/practice/[sessionId]/page.tsx", "utf8");
    expect(page).toContain("practiceView(getLearnerDb(), learner.id, sessionId)");
    const actions = readFileSync("src/app/kids/practice/actions.ts", "utf8");
    expect(actions).toMatch(/startOwnPractice\(getLearnerDb\(\), learner, topic/);
    const phone = readFileSync("src/lib/mobile-practice.ts", "utf8");
    expect(phone).toContain("practiceView(getLearnerDb(), learner.id, sessionId)");
    expect(phone).toContain("startOwnPractice(db, learner, topicId");
    const own = readFileSync("src/practice/todays-holds.ts", "utf8");
    expect(own).toContain("startPractice(db, learner, topicId");
    expect(readFileSync("src/app/api/mobile/v1/practice/[sessionId]/route.ts", "utf8")).toContain(
      "mobilePracticeView",
    );
  });

  it("the bundled lesson sample equals the stored lesson text", async () => {
    const fixture = json<{
      skill: string;
      lessons: { skill: string; language: string; explanation: number; steps: unknown[] }[];
    }>("lessonFixture.json");
    const failures: string[] = [];
    expect(fixture.lessons.length).toBeGreaterThan(0);
    for (const l of fixture.lessons) {
      const stored = await db.skillLesson.findFirst({
        where: { skill: { code: l.skill }, language: l.language, explanation: l.explanation },
        select: { steps: true },
      });
      if (!stored) {
        failures.push(`${l.skill}/${l.explanation} ${l.language}: missing`);
        continue;
      }
      const pick = (steps: unknown) =>
        (steps as { text: string; visual?: unknown }[]).map((s) => ({
          text: s.text,
          visual: s.visual ?? null,
        }));
      if (canon(pick(stored.steps)) !== canon(pick(l.steps)))
        failures.push(`${l.skill}/${l.explanation} ${l.language}: stale steps`);
    }
    expect(failures).toEqual([]);
  });

  describe("Life Skills safety corrections (founder, 22 December 2026)", () => {
    it("the banks carry exactly the seven approved corrections, unchanged", () => {
      const superseded = Object.fromEntries(
        lsFiles.flatMap((f) => (f.superseded || []).map((s) => [s.id, s.by])),
      );
      expect(superseded).toEqual({
        ...Object.fromEntries(Object.entries(LS_CORRECTIONS).map(([id, c]) => [id, c.by])),
        // Not a safety correction: a question with four right answers, replaced (FD-0129).
        "LS-G2-T1-01-01-Q2": "LS-G2-T1-01-01-Q2v2",
      });
      for (const [id, c] of Object.entries(LS_CORRECTIONS)) {
        expect(lsBank.has(id), id + " must not be a question again").toBe(false);
        const q = lsBank.get(c.by);
        expect(q, c.by).toBeTruthy();
        expect(sha256(canon(q)), c.by + " differs from the approved correction").toBe(c.sha256);
      }
    });

    it("phone and web are served the corrected wording in both languages, and the phone route marks the corrected key right", async () => {
      state.allowDraft = false;
      const failures: string[] = [];
      for (const language of ["en", "af"] as Lang[]) {
        const ids = Object.values(LS_CORRECTIONS).map((c) => c.by);
        const { out, problems } = await serve(ids, () => language);
        failures.push(...problems);
        for (const id of ids) {
          const s = out.get(id)!;
          if (!lsBank.has(id)) {
            failures.push(id + ": the approved correction is missing from the bank");
            continue;
          }
          const bank = lsBank.get(id)![language];
          if (typeof s === "string" || !s.tap) {
            failures.push(id + " " + language + ": " + (typeof s === "string" ? s : "not tap"));
            continue;
          }
          if (s.prompt !== bank.prompt) failures.push(id + " " + language + ": prompt");
          if ((bank.hint ?? "") !== s.tap.hint) failures.push(id + " " + language + ": hint");
          if (lsBank.get(id)!.format !== "true_false") {
            const want = Object.entries(bank.options || {}).map(([key, text]) => ({ key, text }));
            if (
              canon(optionText(s.tap.options.map(({ key, text }) => ({ key, text })))) !==
              canon(optionText(want))
            )
              failures.push(id + " " + language + ": options");
          }
          for (const o of s.tap.options)
            if (/boil|kook/i.test(o.text) && !/grown-up|grootmens/i.test(o.text))
              failures.push(id + " " + language + ": a child is told to boil water");
        }
      }
      // A real phone round on each correction's topic: answered right through the phone route.
      const rows = await rowsFor(Object.values(LS_CORRECTIONS).map((c) => c.by));
      for (const [id, row] of rows) {
        const kid = await phoneChild(row.objective.topic.grade.number, "en");
        const learner = { id: kid.id, gradeNumber: kid.grade, language: kid.language };
        const q = (await questionsForTopics(db, learner, [row.objective.topicId], false)).find(
          (x) => x.id === row.id,
        )!;
        const sessionId = (await createSession(db, learner, row.objective.topicId, [q], {
          size: 1,
          activity: "round",
          inOrder: true,
        }))!;
        // The safe answer is worked out from the approved bank item, not from what the database
        // stored: the bank's right option texts are found among the options the phone was shown.
        const bankItem = lsBank.get(row.authoredKey!)!;
        const shown = await (await phoneView(get(kid.token), params(sessionId))).json();
        let safe: string;
        if (bankItem.format === "true_false") safe = String(bankItem.answer);
        else {
          const keyFor = new Map<string, string>(
            (shown.current.tap.options as Option[]).map((o) => [o.text, o.key]),
          );
          const want = [bankItem.answer].flat() as string[];
          const served = want.map((k) => keyFor.get(bankItem.en.options![k]));
          expect(served, id + ": the safe options are shown").not.toContain(undefined);
          safe = served.join(",");
        }
        // The answer a child would most likely get wrong is marked wrong.
        const wrong = await scriptedAnswer(db, sessionId, 0, false);
        expect(wrong, id).not.toBe(safe);
        const res = await phoneAnswer(
          post(kid.token, { index: 0, answer: safe }),
          params(sessionId),
        );
        expect(res.status, id).toBe(200);
        expect(await res.json(), id + ": the approved safe answer is marked right").toMatchObject({
          correct: true,
        });
        // A second round on the same question: the wrong answer is marked wrong.
        const again = (await createSession(db, learner, row.objective.topicId, [q], {
          size: 1,
          activity: "round",
          inOrder: true,
        }))!;
        const wrongAgain = await scriptedAnswer(db, again, 0, false);
        const res2 = await phoneAnswer(
          post(kid.token, { index: 0, answer: wrongAgain }),
          params(again),
        );
        expect(res2.status, id).toBe(200);
        expect(await res2.json(), id + ": a wrong answer is marked wrong").toMatchObject({
          correct: false,
        });
      }
      expect(failures).toEqual([]);
    }, 120_000);

    it("the superseded originals and held questions are never served, drafts off or on", async () => {
      const originals = Object.keys(LS_CORRECTIONS);
      const heldKeys = holdList()
        .holds.filter((h) => h.kind === "question")
        .flatMap((h) => [h.key, ...(h.replacedBy ? [h.replacedBy] : [])]);
      const stored = await rowsFor([...originals, ...heldKeys]);
      for (const id of originals)
        if (stored.has(id)) expect(stored.get(id)!.status, id).toBe("retired");
      const servedKeys: string[] = [];
      const topics = await db.topic.findMany({
        where: { subject: { code: "LS" } },
        select: { id: true, grade: { select: { number: true } } },
      });
      for (const allowDraft of [false, true]) {
        state.allowDraft = allowDraft;
        for (const grade of [1, 2, 3, 4, 5, 6, 7]) {
          const ids = topics.filter((t) => t.grade.number === grade).map((t) => t.id);
          if (!ids.length) continue;
          const learner = { id: "00000000-0000-4000-8000-000000000000", gradeNumber: grade };
          servedKeys.push(
            ...(await questionsForTopics(db, learner, ids, allowDraft)).map(
              (q) => q.authoredKey ?? "",
            ),
          );
        }
        for (const id of originals)
          expect(servedKeys, `${id} (drafts ${allowDraft})`).not.toContain(id);
        if (!allowDraft)
          for (const id of heldKeys) expect(servedKeys, `held ${id}`).not.toContain(id);
        for (const c of Object.values(LS_CORRECTIONS)) expect(servedKeys, c.by).toContain(c.by);
      }
      // A real phone round started through the phone's own start route on each original's
      // topic: every question it serves is a bank question, never a superseded original.
      state.allowDraft = false;
      const rows = await rowsFor(Object.values(LS_CORRECTIONS).map((c) => c.by));
      const bankPrompts = new Set([...lsBank.values()].flatMap((q) => [q.en.prompt, q.af.prompt]));
      for (const row of rows.values()) {
        const kid = await phoneChild(row.objective.topic.grade.number, "en");
        const start = await phoneStart(post(kid.token, { topicId: row.objective.topicId }));
        expect([200, 201]).toContain(start.status);
        const { sessionId } = await start.json();
        for (let i = 0; i < 10; i++) {
          const v = await (await phoneView(get(kid.token), params(sessionId))).json();
          if (!v.current) break;
          if (v.current.type === "tap")
            expect(bankPrompts.has(v.current.prompt), v.current.prompt).toBe(true);
          const right = await scriptedAnswer(db, sessionId, v.index, true);
          await phoneAnswer(post(kid.token, { index: v.index, answer: right }), params(sessionId));
        }
      }
      // Nor does the phone bundle carry an original.
      const bundledIds = strings([...CHECKED_FILES].map((f) => json<unknown>(f)));
      for (const id of originals) expect(bundledIds.has(id), id).toBe(false);
    }, 180_000);

    // A-SAF-3 (CAR1 RDG-03): every held question, whatever its subject (the Afrikaans FAL Grade 7
    // reading questions R0 found defective), is never served with drafts off: not in the practice
    // pool of its topic (web practice, quick, memory and practice tests read it), and not through
    // the phone's own start and view routes.
    it("every held question is left out of its topic's pool and the phone's rounds, drafts off", async () => {
      const heldKeys = holdList()
        .holds.filter((h) => h.kind === "question")
        .flatMap((h) => [h.key, ...(h.replacedBy ? [h.replacedBy] : [])]);
      for (const k of ["AFRFAL-G7-T1-02-01-Q6", "AFRFAL-G7-T3-02-01-Q7", "AFRFAL-G7-T3-02-02-Q8"])
        expect(heldKeys).toContain(k);
      const rows = await rowsFor(heldKeys);
      expect(rows.size).toBe(heldKeys.length);
      state.allowDraft = false;
      const heldPrompts = new Set<string>();
      for (const row of rows.values()) {
        expect(row.status, row.authoredKey!).toBe("draft");
        const c = row.content as { en?: { prompt?: string }; af?: { prompt?: string } };
        for (const t of [c.en?.prompt, c.af?.prompt]) if (t) heldPrompts.add(t);
        const learner = {
          id: "00000000-0000-4000-8000-000000000000",
          gradeNumber: row.objective.topic.grade.number,
        };
        const pool = await questionsForTopics(db, learner, [row.objective.topicId], false);
        expect(pool.length, row.authoredKey!).toBeGreaterThan(0);
        expect(pool.map((q) => q.authoredKey)).not.toContain(row.authoredKey);
      }
      for (const row of rows.values()) {
        // A child who takes the subject: Afrikaans First Additional goes with English at home.
        const home = row.authoredKey!.startsWith("AFRFAL-") ? "en" : "af";
        const kid = await phoneChild(row.objective.topic.grade.number, home);
        for (let round = 0; round < 3; round++) {
          const start = await phoneStart(post(kid.token, { topicId: row.objective.topicId }));
          expect([200, 201]).toContain(start.status);
          const { sessionId } = await start.json();
          for (let i = 0; i < 12; i++) {
            const v = await (await phoneView(get(kid.token), params(sessionId))).json();
            if (!v.current) break;
            expect(typeof v.current.prompt).toBe("string");
            expect(heldPrompts.has(v.current.prompt), v.current.prompt).toBe(false);
            const right = await scriptedAnswer(db, sessionId, v.index, true);
            await phoneAnswer(
              post(kid.token, { index: v.index, answer: right }),
              params(sessionId),
            );
          }
        }
      }
    }, 180_000);
  });
});
