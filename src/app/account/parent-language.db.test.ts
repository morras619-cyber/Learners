/**
 * LE8.25, with a real database and made-up families: the parent's own pages in the language the
 * parent chose, remembered in one cookie. With INTELLIGENT_HOME off the cookie changes nothing.
 */
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  parentId: "",
  cookies: new Map<string, string>(),
  set: [] as { name: string; value: string; httpOnly?: boolean; path?: string }[],
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: "p@example.test", role: "parent" }),
}));
/** The school dates shown (LE5.04, #82): a test passes in the day it is about. */
const school = vi.hoisted(() => ({ period: null as unknown }));
vi.mock("@/lib/school-days", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/school-days")>();
  return {
    ...real,
    shownSchoolPeriod: () => school.period,
  };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      state.cookies.has(name) ? { name, value: state.cookies.get(name)! } : undefined,
    set: (name: string, value: string, o: object) => state.set.push({ name, value, ...o }),
  }),
}));

import { asked, renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { homeworkParentFor } from "@/i18n/homework-parent";
import { parentWords } from "@/i18n/parent";
import { WHAT_WE_ASK } from "@/i18n/parent/child-form";
import { checkupAnswers, makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { addDays, createEvent, eventFormChoices, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { PARENT_LANGUAGE_COOKIE, parentLanguage, parentPageOr } from "@/lib/parent-language";
import AddEventPage from "./calendar/add/[childId]/page";
import EditEventPage from "./calendar/event/[eventId]/page";
import ReadyPage from "./calendar/event/[eventId]/ready/page";
import CalendarPage from "./calendar/page";
import StudyPlanPage from "./calendar/plan/[childId]/page";
import CheckupPage from "./children/[childId]/checkup/page";
import ClassPage from "./children/[childId]/class/page";
import EditChildPage from "./children/[childId]/edit/page";
import { englishIn, partsOf, textsOf } from "./children/[childId]/learning/bilingual-check";
import HomeworkHelperPage from "./children/[childId]/homework/page";
import MissionsPage from "./children/[childId]/missions/page";
import ChildPage from "./children/[childId]/page";
import ProgressPage from "./children/[childId]/progress/page";
import TestsPage from "./children/[childId]/tests/page";
import NewChildPage from "./children/new/page";
import { setParentLanguageAction } from "./language-action";
import NotificationsPage from "./notifications/page";
import AccountPage from "./page";
import LinkPhonePage from "./phones/new/page";

const db = testDb();
state.db = db;
function switchTo(on: boolean, language?: "en" | "af") {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
  state.cookies.clear();
  if (language) state.cookies.set(PARENT_LANGUAGE_COOKIE, language);
}

let f: { parentId: string; childId: string };
let eventId = "";
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  switchTo(true);
  f = await makeFamily(db, "taal@example.test", "Neo");
  state.parentId = f.parentId;
  const { subjects } = await eventFormChoices(db, f.parentId, f.childId, true);
  const maths = subjects.find((s) => s.code === "MATH")!;
  const topics = maths.terms.flatMap((t) => t.topics).slice(0, 2);
  await setClassTopic(
    db,
    f.childId,
    topics[0].id,
    learnerOptions(await getChild(db, f.parentId, f.childId), true),
  );
  await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: "Toets A",
      date: addDays(todayInSA(), 5),
      subjectCode: "MATH",
      topicIds: topics.map((t) => t.id),
      reminderDaysBefore: 7,
    },
    { allowDraftContent: true },
  );
  // A check-up report with something in it: a mix-up, a skill that needs help, one that is fine.
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
  await checkupAnswers(db, f.childId, "FR6-ADDSUB", ago(1), {
    answers: 8,
    right: 1,
    days: 4,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  await checkupAnswers(db, f.childId, "FR5-ADDSUB", ago(1), { answers: 6, right: 1, days: 3 });
  await checkupAnswers(db, f.childId, "FR6-EQUIV", ago(1), { answers: 8, right: 8, days: 4 });
  await db.learnerProfile.update({
    where: { id: f.childId },
    data: { pinLockedUntil: new Date(Date.now() + 86_400_000) },
  });
  for (const [day, done] of [
    [1, true],
    [2, false],
  ] as const)
    await db.dailyMission.create({
      data: {
        learnerProfileId: f.childId,
        day: new Date(`${addDays(todayInSA(), -day)}T00:00:00Z`),
        steps: [],
        completedAt: done ? ago(day) : null,
      },
    });
  eventId = (await db.calendarEvent.findFirstOrThrow({ where: { learnerProfileId: f.childId } }))
    .id;
}, 600_000);
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** The part of a page that waits for the request (the first child of <Page>). */
const inside = (page: ReactNode) => {
  const c = asked(page).props.children as ReactNode;
  return renderPage(Array.isArray(c) ? c[0] : c);
};
const props = (extra: Record<string, string> = {}) =>
  ({
    params: Promise.resolve({ childId: f.childId, eventId }),
    searchParams: Promise.resolve(extra),
  }) as never;
const PAGES: Record<string, () => Promise<string>> = {
  home: () => inside(AccountPage(props())),
  child: () => inside(ChildPage(props())),
  calendar: () => inside(CalendarPage(props())),
  add: () => inside(AddEventPage(props())),
  edit: () => inside(EditEventPage(props())),
  ready: () => inside(ReadyPage(props())),
  plan: () => inside(StudyPlanPage(props())),
  tests: () => inside(TestsPage(props())),
  class: () => inside(ClassPage(props())),
  notifications: () => inside(NotificationsPage(props())),
  newChild: () => inside(NewChildPage()),
  editChild: () => inside(EditChildPage(props())),
  linkPhone: () => inside(LinkPhonePage()),
  checkup: () => inside(CheckupPage(props())),
  missions: () => inside(MissionsPage(props({ notice: "on" }))),
  progress: () => renderPage(ProgressPage(props())),
  homework: () => renderPage(HomeworkHelperPage(props())),
};
/** The page without what stays English on purpose: consent, privacy and the national patterns. */
const own = (html: string) => {
  const parts = html.split(
    /(<div lang="en-ZA"[^]*?<\/section><\/div>|<span lang="en-ZA">.*?<\/span>)/,
  );
  return parts.filter((_, i) => i % 2 === 0).join("");
};

describe("The parent's own pages in the parent's language", () => {
  it.each(Object.keys(PAGES))("%s: English by default, all in Afrikaans once chosen", async (p) => {
    switchTo(true);
    const en = await PAGES[p]();
    switchTo(true, "af");
    const af = await PAGES[p]();
    expect(af).toContain('lang="af-ZA"');
    // The same page: the same marked parts, links and fields, in the other language.
    expect(partsOf(af)).toEqual(partsOf(en));
    const fields = (h: string) => [...h.matchAll(/ name="(\w+)"/g)].map((m) => m[1]);
    expect(fields(af)).toEqual(fields(en));
    // Not this page's own text: the curriculum's names (some have no Afrikaans name, and language
    // subjects keep their own), "Sport" (the same word) and the phone's own English button.
    const names = [
      ...(await db.topic.findMany({ select: { title: true } })).map((t) => t.title),
      ...(await db.subject.findMany({ select: { name: true } })).map((x) => x.name),
      "Add to Home Screen",
    ];
    const leaks = englishIn(own(af), own(en), [
      "Neo",
      "Toets A",
      "p@example.test",
      "Afrikaans",
      "Sport",
      // The language choice names each language in itself, and a panda is a panda.
      "English",
      "Panda",
      // The app's own name, in the header.
      "Wraggies",
    ]).filter((x) => !/^Do\. \d+ \S+?(, \d\d:\d\d)?$/.test(x)); // "Do. 24 Des.", with or without a time: Donderdag

    expect(
      leaks.filter((x) => !names.some((n) => x.includes(n)) && /[a-z]/i.test(x)).join("\n"),
    ).toBe("");
  });

  it.each(Object.keys(PAGES).filter((p) => p !== "progress" && p !== "homework"))(
    "%s: with the switch off the cookie changes nothing",
    async (p) => {
      switchTo(false);
      const before = await PAGES[p]();
      switchTo(false, "af");
      expect(await PAGES[p]()).toBe(before);
      expect(before).not.toContain('data-testid="page-language"');
      expect(before).not.toContain("af-ZA");
    },
  );

  it("a stored title like 'Maths test' is in the parent's language on every page; the field keeps it", async () => {
    const { title } = await db.calendarEvent.findUniqueOrThrow({ where: { id: eventId } });
    await db.calendarEvent.update({ where: { id: eventId }, data: { title: "Maths test" } });
    try {
      switchTo(true, "af");
      for (const p of ["home", "calendar", "ready", "plan", "tests"])
        expect(await PAGES[p](), p).not.toContain("Maths test");
      expect(await PAGES.calendar()).toContain("Wiskundetoets");
      expect(await PAGES.edit()).toContain('value="Maths test"');
      switchTo(true);
      expect(await PAGES.calendar()).toContain("Maths test");
    } finally {
      await db.calendarEvent.update({ where: { id: eventId }, data: { title } });
    }
  });

  it("calendar: no school dates until they are switched on; then the term or the holiday, in both languages (LE5.04, LE5.18)", async () => {
    try {
      for (const [language, term, holiday, official] of [
        ["en", "Term 3: ", "School holiday. Term 4 starts on ", "independent school"],
        ["af", "Kwartaal 3: ", "Skoolvakansie. Kwartaal 4 begin op ", "Onafhanklike skool"],
      ] as const) {
        switchTo(true, language);
        school.period = null;
        expect(await PAGES.calendar()).not.toContain('data-testid="school-dates"');
        school.period = { kind: "term", term: 3, start: "2026-07-21", end: "2026-09-23" };
        const inTerm = await PAGES.calendar();
        expect(inTerm).toContain(term);
        expect(inTerm).toContain(official);
        school.period = { kind: "holiday", next: { term: 4, start: "2026-10-06" } };
        expect(await PAGES.calendar()).toContain(holiday);
      }
    } finally {
      school.period = null;
    }
  });

  it("home: what a tap does and when a child last worked are in sight; requests come first", async () => {
    switchTo(true);
    const home = await PAGES.home();
    // "Set up this device" logs the parent out here: never only behind a fold.
    const seen = home.replace(/<details[^]*?<\/details>/g, "");
    expect(seen).toContain("You will be logged out here.");
    expect(seen).toContain("Last active:");
    for (const x of ["What you agreed to", "Withdraw my consent and log out", "Delete my account"])
      expect(home).toContain(x);
  });

  it("consent and its withdrawal stay English, are read out so, and say why; links and headings do not", async () => {
    switchTo(true, "af");
    const home = await PAGES.home();
    const note = parentWords("af").englishOnly!;
    expect(textsOf(home)).toContain(note);
    expect(home).toMatch(/Waartoe u ingestem het[^]*<div lang="en-ZA"[^]*Withdraw my consent/);
    expect(home).toContain("Vee my rekening uit");
    expect(home).not.toMatch(/What you agreed to|Delete my account/);
    // FD-0139: the child's own page has no English part left.
    const child = await PAGES.child();
    expect(textsOf(child)).not.toContain(note);
    expect(child).toMatch(/ se data af[^]*Vee .* se profiel uit/);
    expect(child).not.toMatch(/Download |Delete /);
    // Adding a child: what we store, and the consent sentence.
    const add = await PAGES.newChild();
    expect(add).toContain(`<span lang="en-ZA">${WHAT_WE_ASK}</span>`);
    expect(add).toMatch(/<span lang="en-ZA">I am this child/);
    expect(textsOf(add).filter((x) => x === note)).toHaveLength(2);
    switchTo(true);
    expect(textsOf(await PAGES.home())).not.toContain(note);
  });
});

it("the check-up report never says 'struggles', also for the one mix-up the bank words so", async () => {
  await checkupAnswers(db, f.childId, "FR6-ADDSUB", new Date(), {
    answers: 8,
    right: 0,
    days: 4,
    code: "MIXED_CONVERSION",
  });
  switchTo(true);
  const html = await PAGES.checkup();
  expect(html).toContain("Mixes up how many parts are in a mixed number");
  expect(html).not.toMatch(/struggl/i);
  switchTo(true, "af");
  expect(await PAGES.checkup()).not.toMatch(/struggl|sukkel/i);
});

describe("How the Homework Helper works (LE6.25)", () => {
  it("says what it does and does not do, for the child's grade, without a claim about the child", async () => {
    for (const lang of ["en", "af"] as const) {
      switchTo(true, lang);
      const html = await PAGES.homework();
      const w = homeworkParentFor(lang);
      const said = textsOf(html);
      for (const line of [...w.how, ...w.not, w.wait, w.help]) expect(said).toContain(line);
      expect(html).toContain("<li>");
      // The made-up child is in Grade 6: steps are named, Grade 7's powers are not.
      const about = homeworkKindsFor(lang).about;
      expect(said).toContain(about.steps);
      expect(said).not.toContain(about.power);
      expect(html).toContain(lang === "en" ? "not yet teacher-reviewed" : "Prototipe");
      expect(html).not.toMatch(/\d ?%|master|proven|diagnos|struggl/i);
    }
  });

  it("linked from the child's page only with both switches; else the page is not there", async () => {
    const link = `/account/children/${f.childId}/homework`;
    switchTo(true);
    expect(await PAGES.child()).toContain(link);
    vi.stubEnv("ALLOW_DRAFT_CONTENT", "false");
    resetConfigForTests();
    expect(await PAGES.child()).not.toContain(link);
    await expect(PAGES.homework()).rejects.toThrow(/NOT_FOUND|404/);
    switchTo(false);
    expect(await PAGES.child()).not.toContain(link);
    await expect(PAGES.homework()).rejects.toThrow(/NOT_FOUND|404/);
  });

  it("never opens for another family's child", async () => {
    switchTo(true);
    const other = await makeFamily(db, "ander@example.test", "Anele");
    await expect(
      renderPage(HomeworkHelperPage({ params: Promise.resolve({ childId: other.childId }) })),
    ).rejects.toThrow(/NOT_FOUND|404/);
  });
});

describe("Keeping the choice", () => {
  const choose = (language: string, back: string) => {
    const form = new FormData();
    form.set("language", language);
    form.set("back", back);
    return setParentLanguageAction(form).catch((e: { digest?: string }) => e.digest);
  };

  it("one cookie with 'en' or 'af', and back to the same page", async () => {
    switchTo(true);
    state.set = [];
    expect(await choose("af", "/account/calendar?weeks=12&lang=en")).toContain(
      ";/account/calendar?weeks=12;",
    );
    expect(await choose("<script>", "/account")).toContain(";/account;");
    expect(state.set.map((c) => [c.name, c.value, c.httpOnly])).toEqual([
      [PARENT_LANGUAGE_COOKIE, "af", true],
      [PARENT_LANGUAGE_COOKIE, "en", true],
    ]);
  });

  it("never leads away from the parent's own pages", () => {
    for (const bad of [
      "https://evil.example/account",
      "//evil.example",
      "/account/../kids",
      "/accounts",
      "/account\\evil",
      "/kids",
      "",
      null,
    ])
      expect(parentPageOr(bad)).toBe("/account");
    expect(parentPageOr("/account/children/x/progress?subject=MATH&lang=af")).toBe(
      "/account/children/x/progress?subject=MATH",
    );
  });

  it("a page's own ?lang wins; a strange cookie is English; switched off, only ?lang works", async () => {
    switchTo(true, "af");
    expect(await parentLanguage()).toBe("af");
    expect(await parentLanguage("en")).toBe("en");
    state.cookies.set(PARENT_LANGUAGE_COOKIE, "xx");
    expect(await parentLanguage()).toBe("en");
    switchTo(false, "af");
    expect(await parentLanguage()).toBe("en");
    expect(await parentLanguage("af")).toBe("af");
  });
});
