/**
 * LE1.08, LE2.10, LE2.21, LE3.15, with a real database and made-up children: Grades 1-3, 4-6 and
 * 7 get their own presentation of the home, subject and topic pages, with the same six
 * destinations and one invitation; the draft mascot library speaks only where draft content may
 * be shown; and with the switch off none of it exists.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
  getDeviceToken: async () => undefined,
}));

import { renderPage } from "@/app/kids/__fixtures__/render-page";
import SubjectPage from "@/app/kids/subjects/[code]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeAf } from "@/i18n/home-af";
import { homeEn } from "@/i18n/home-en";
import { invitationLibrary } from "@/i18n/invitations";
import { approveTopicOf } from "@/learning/engine/__fixtures__/journeys";
import { setClassTopic } from "@/lib/class-topics";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { gradeGroup } from "@/lib/grade-group";
import { createChild, getChild } from "@/lib/learners";
import { phoneNext, phoneSubjectStep } from "@/lib/mobile-tutor";
import { mobileSubject } from "@/lib/mobile-curriculum";
import { topicsWithWork } from "@/practice/topics-with-work";
import HomePage from "./page";

const db = testDb();
state.db = db;

function switchTo(home: boolean, drafts = true) {
  vi.stubEnv("INTELLIGENT_HOME", String(home));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(drafts));
  // Wraggies World is then not built yet, so its note says so for every grade.
  vi.stubEnv("PIZZA_SHOP", "false");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
/** A child whose class is busy with the second maths topic that has questions, or `topicCode`. */
async function child(gradeNumber: number, language: "en" | "af" = "en", topicCode?: string) {
  const parent = await db.user.create({
    data: { email: `grades-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "owl",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const { device } = await createFamilyDevice(db, parent.id);
  const learner = (await getChild(db, parent.id, c.id))!;
  state.learner = learner;
  state.deviceId = device.id;
  // Without a check-up: that panel streams in by itself, which this simple renderer cannot do.
  const checkups = await db.diagnosticSkill.findMany({ select: { topicId: true } });
  const topics = await db.topic.findMany({
    where: {
      id: { notIn: checkups.map((k) => k.topicId) },
      subject: { code: "MATH" },
      grade: { number: gradeNumber },
      kind: "topic",
      objectives: { some: { questions: { some: {} } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
  const inClass = topicCode
    ? await db.topic.findFirstOrThrow({
        where: { code: topicCode, curriculumVersion: { isActive: true } },
      })
    : (topics[1] ?? topics[0]);
  expect(await setClassTopic(db, c.id, inClass.id, learnerOptions(learner, true))).toBe(true);
  return { childId: c.id, learner, topicId: inClass.id };
}

const plain = (html: string) =>
  html
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replace(/<!-- -->/g, "");
const home = async () =>
  plain(await renderPage((HomePage() as unknown as { props: { children: never } }).props.children));
const subject = async () =>
  plain(
    await renderPage(
      SubjectPage({ params: Promise.resolve({ code: "MATH" }), searchParams: Promise.resolve({}) }),
    ),
  );
const topicPage = (topicId: string) =>
  renderPage(
    TopicPage({ params: Promise.resolve({ topicId }), searchParams: Promise.resolve({}) } as never),
  );
const board = (html: string) => html.split("data-board=")[1].split("<h2")[0];
/** Every hook of the library for one child: which one is shown is worked out per day. */
const hooks = (grade: number, language: string) =>
  Object.values(invitationLibrary(language).words).flatMap((w) =>
    w[gradeGroup(grade)].map((x) => x.hook),
  );
/** The words on the note without its buttons' own words. */
const noteWords = (note: string) =>
  note
    .split("data-board-choices")[0]
    .replace(/^[^>]*>/, "")
    .replace(/<[^>]*>?/g, " ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const shown = (html: string, texts: string[]) => texts.filter((x) => html.includes(x));

describe.each([
  [2, "en"],
  [2, "af"],
  [5, "en"],
  [5, "af"],
  [7, "en"],
  [7, "af"],
] as const)("Grade %i in %s", (grade, language) => {
  const h = language === "af" ? homeAf : homeEn;
  const group = gradeGroup(grade);

  it("home: the same six destinations and one invitation, in the mascot's own words", async () => {
    const f = await child(grade, language);
    const html = await home();
    expect(html).toContain(`data-grades="${group}"`);
    for (const name of Object.values(h.destinations)) expect(html).toContain(`<strong>${name}<`);
    expect(html.match(/ data-board=/g)).toHaveLength(1);
    const words = board(html);
    expect(shown(words, hooks(grade, language))).toHaveLength(1);
    // "Hi Lindi!" is already above. Grades 1 to 3: the whole note is at most 12 words.
    expect(words).not.toContain("Lindi");
    if (group === "young") expect(noteWords(words)).toBeLessThanOrEqual(12);
    expect(words).toContain(`>${invitationLibrary(language).other[group].short}<`);
    // Within a day the page says the same thing every time it opens.
    expect(board(await home())).toBe(words);
    // The youngest read no small lines, except one that changes what a note does.
    if (group === "young") expect(html).not.toContain(h.sketch.notes.learn);
    else expect(html).toContain(h.sketch.notes.learn);
    expect(html).toContain(h.sketch.notes.soon);
    expect(html).toContain('src="/mascots/owl-welcoming.webp"');
    // The phone invites with the same words.
    const session = { deviceId: state.deviceId, learner: f.learner };
    const phone = (await phoneNext(db, session)).board!;
    for (const x of [phone.title, phone.action]) expect(words).toContain(x);
    // The youngest see the subject's picture and name instead of the plan's own topic line.
    if (group === "young") {
      expect(words).toContain('data-testid="invited-subject"');
      expect(words).not.toContain(phone.mission);
    } else expect(words).toContain(phone.mission);
  });

  it("subject and topic: the same look, every topic with work still a choice", async () => {
    const f = await child(grade, language);
    const html = await subject();
    expect(html).toContain(`data-grades="${group}"`);
    const note = html.split('data-testid="subject-invitation"')[1].split("</section>")[0];
    expect(shown(note, hooks(grade, language))).toHaveLength(1);
    expect(note).toContain('href="#topics"');
    const list = html.split('id="topics"')[1];
    // Every topic with something to do, once (topics-with-work.db.test.ts has the rule itself).
    const all = await db.topic.findMany({
      where: { subject: { code: "MATH" }, grade: { number: grade }, kind: "topic" },
      select: { id: true },
    });
    const work = await topicsWithWork(
      db,
      f.learner,
      all.map((t) => t.id),
      true,
    );
    expect(list.match(/href="\/kids\/topics\//g)!.length).toBe(work.size);
    // One term open: the one the class is in. In Grades 1 to 6 opening another closes it; in
    // Grade 7 the child may open as many as they like, each a compact list.
    const terms = list.split("<details").filter((x) => x.includes("<h2>"));
    const open = terms.filter((x) => /^[^>]* open=/.test(x));
    expect(terms.length).toBeGreaterThan(1);
    expect(open).toHaveLength(1);
    expect(open[0]).toContain(`/kids/topics/${f.topicId}`);
    for (const x of terms) {
      expect(x).toMatch(/<summary><h2>[^<]+<\/h2><\/summary>/);
      expect(/^[^>]* name="term"/.test(x)).toBe(group !== "senior");
    }
    const phone = await mobileSubject(db, f.learner, "MATH", true, state.deviceId);
    expect(note).toContain(phone!.invitation!.title);
    expect(note.includes(phone!.invitation!.line)).toBe(group !== "young");
    expect(await topicPage(f.topicId)).toContain(`data-grades="${group}"`);
  });
});

// Skills with check-up questions for the grade: the Brain can lead their topics.
const LED = [
  [2, "ADD2-TO20"],
  [6, "FR6-ADDSUB"],
  [7, "FRA7-OF"],
] as const;

it.each(LED)(
  "Grade %i: a topic the Brain leads is invited to in the same way",
  async (grade, skill) => {
    const { topicId } = await db.diagnosticSkill.findFirstOrThrow({ where: { code: skill } });
    const { code } = await db.topic.findUniqueOrThrow({ where: { id: topicId } });
    const f = await child(grade, "en", code);
    const words = board(await home());
    const { next, board: phone } = await phoneNext(db, {
      deviceId: state.deviceId,
      learner: f.learner,
    });
    // The Brain's own step: with nothing known yet, a check-up on this topic.
    expect(next).toMatchObject({ kind: "checkup", topicId });
    const diagnose = invitationLibrary("en").words.diagnose[gradeGroup(grade)];
    expect(
      shown(
        words,
        diagnose.map((w) => w.hook),
      ),
    ).toEqual([phone!.title]);
    if (grade === 2) expect(noteWords(words)).toBeLessThanOrEqual(12);
  },
);

it.each(LED)(
  "LE2-AC04, Grade %i: without leave to show drafts, the approved words stay and the look still fits",
  async (grade, skill) => {
    const f = await child(grade);
    const topicId = await approveTopicOf(db, skill);
    await setClassTopic(db, f.childId, topicId, learnerOptions(f.learner, true));
    switchTo(true, false);
    const html = await home();
    const words = board(html);
    expect(html).toContain(`data-grades="${gradeGroup(grade)}"`);
    expect(shown(words, hooks(grade, "en"))).toEqual([]);
    expect(words).not.toContain("Lindi");
    expect(
      shown(
        words,
        Object.values(homeEn.invitation).map((w) => `>${w.title}<`),
      ),
    ).toHaveLength(1);
    expect(words).toContain(`>${homeEn.somethingElse.short}<`);
    const note = (await subject()).split('data-testid="subject-invitation"')[1];
    expect(shown(note, hooks(grade, "en"))).toEqual([]);
  },
);

it("a round's or test's own next step keeps the approved short words", async () => {
  const f = await child(5);
  const step = await phoneSubjectStep(
    db,
    { deviceId: state.deviceId, learner: f.learner },
    "MATH",
    { topicIds: [f.topicId] },
  );
  expect(Object.values(homeEn.invitation).map((w) => w.title)).toContain(step!.title);
});

it.each([2, 5, 7])("switch off, Grade %i: no grade look, no library, no note", async (grade) => {
  const f = await child(grade);
  switchTo(false);
  for (const html of [await home(), await subject(), plain(await topicPage(f.topicId))]) {
    expect(html).not.toMatch(/data-grades|subject-invitation|\/(sketch|mascots)\//);
    expect(shown(html, hooks(grade, "en"))).toEqual([]);
  }
});

describe("a coming test on the home page as it was (#105)", () => {
  it("always leads on to My Calendar, where its buttons are; other days need no button", async () => {
    switchTo(false);
    const c = await child(2);
    const { id: parentId } = await db.user.findFirstOrThrow(); // the only family here
    const add = (kind: "test" | "sport", title: string) =>
      createEvent(
        db,
        parentId,
        c.childId,
        {
          kind,
          title,
          date: addDays(todayInSA(), 1),
          subjectCode: kind === "test" ? "MATH" : null,
        },
        { allowDraftContent: true },
      );
    const page = async () =>
      renderPage((HomePage() as unknown as { props: { children: never } }).props.children);
    const way = /<a[^>]*href="\/kids\/calendar"[^>]*>(?:(?!<\/a>)[\s\S])*My calendar<\/a>/g;
    await add("sport", "Netball");
    const without = (await page()).match(way)?.length ?? 0;
    await add("test", "Maths test");
    const html = await page();
    expect(html).toContain("Maths test");
    expect(html.match(way)?.length ?? 0).toBe(without + 1);
  });
});
