import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { messagesFor } from ".";
import { homeMessagesFor } from "./home";
import { homeworkMessagesFor } from "./homework";
import { childProgressMessagesFor } from "./child-progress";
import { calendarPlanMessagesFor } from "./calendar-plan";
import { examCentreMessagesFor } from "./exam-centre";
import { practiceExamMessagesFor } from "./practice-exam";

const { WORDS } = createRequire(import.meta.url)("../../mobile/planWords.cjs") as {
  WORDS: Record<string, unknown>[];
};

const { CHALLENGES } = createRequire(import.meta.url)("../../mobile/challengeWords.cjs") as {
  CHALLENGES: Record<string, unknown>[];
};

const { centres, studyInCalendar } = createRequire(import.meta.url)("../../mobile/model.cjs") as {
  centres: string[][];
  studyInCalendar: (on: boolean) => void;
};

/** Every phone word must be the website's word; functions are compared by what they say. */
function same(phone: unknown, web: unknown, where: string) {
  if (typeof phone === "function") {
    for (const args of [
      [1, 1],
      [2, 5],
    ])
      expect((phone as (...a: number[]) => string)(...args), where).toBe(
        (web as (...a: number[]) => string)(...args),
      );
  } else if (typeof phone === "string") expect(phone, where).toBe(web);
  else
    for (const [k, v] of Object.entries(phone as object))
      same(v, (web as Record<string, unknown>)?.[k], `${where}.${k}`);
}

describe("the phone says what the website says (calendar, study, Exam Centre, tests)", () => {
  it.each([
    [0, "en"],
    [1, "af"],
  ])("language %i (%s)", (i, language) => {
    const m = messagesFor(language);
    const { study, plan, test, exams, exam, ...calendar } = WORDS[i];
    same(calendar, m.calendar, "calendar");
    same(study, m.study, "study");
    same(plan, calendarPlanMessagesFor(language), "plan");
    same(test, m.test, "test");
    same(exams, examCentreMessagesFor(language), "exams");
    const practiceExam = practiceExamMessagesFor(language);
    same(exam, practiceExam, "exam");
    // Two words the start page borrows are the practice exam's own on the website.
    const phone = {
      marks: (test as typeof m.test).worth,
      minutes: (study as typeof m.study).minutes,
    };
    same(phone, practiceExam, "exam");
  });

  it.each([
    [0, "en"],
    [1, "af"],
  ])("challenges, language %i (%s)", (i, language) => {
    const web = messagesFor(language).activity;
    same(CHALLENGES[i], web, "activity");
    const phone = CHALLENGES[i].memoryDone as (n: number) => string;
    for (const n of [0, 1, 6]) expect(phone(n)).toBe(web.memoryDone(n));
  });

  it.each([
    [0, "en"],
    [1, "af"],
  ])("the home's My Progress and Homework Helper, language %i (%s)", (i, language) => {
    const tile = (id: string) => centres.find((c) => c[0] === id)!;
    const progress = childProgressMessagesFor(language);
    expect([tile("club")[2 + i], tile("club")[4 + i]]).toEqual([progress.title, progress.note]);
    // LE2.14: with the intelligent home the study plan is in My Calendar, named as on the website.
    studyInCalendar(true);
    expect(tile("plan")[2 + i]).toBe(homeMessagesFor(language).destinations.calendar);
    studyInCalendar(false);
    expect(tile("plan")[2 + i]).toBe(["Study plan", "Studieplan"][i]);
    expect(tile("homework")[2 + i]).toBe(homeworkMessagesFor(language).title);
  });
});
