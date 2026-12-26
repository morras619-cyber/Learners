/**
 * A-PLN-2 (#38): the intelligent homepage's board and words. Every situation and purpose has
 * reviewed words in English and Afrikaans, the board only ever opens a topic page (which checks
 * again on the server) or the six destinations, and no planner-internal value reaches the text.
 */
import { describe, expect, it } from "vitest";
import { homeAf } from "@/i18n/home-af";
import { homeEn, type HomeMessages } from "@/i18n/home-en";
import { invitationsEn } from "@/i18n/invitations/en";
import { boardFor, DESTINATIONS_ANCHOR } from "./home";
import type { Purpose, Situation } from "./types";
import type { ChildView } from "./view";

const PURPOSES: Purpose[] = [
  "resume",
  "diagnose",
  "teach",
  "independent_check",
  "retention_check",
  "transfer_check",
  "practice",
  "test_preparation",
  "explore",
];
const SITUATIONS: Situation[] = [
  "first_login",
  "valid_resume",
  "difficulty",
  "retention_due",
  "upcoming_assessment",
  "brain_next",
  "completed",
  "nothing_due",
  "safeguard_rest",
  "holiday",
  "unavailable",
];
const topic = { title: "Common fractions", subjectName: "Mathematics" };
const view = (
  purpose: Purpose,
  continues = false,
  situation: Situation = "brain_next",
): ChildView => ({
  situation,
  invitation: { kind: "journey", purpose, subjectCode: "MATH", topicId: "t-1", continues },
  choices: [],
  showsTestCard: false,
});
const texts = (b: ReturnType<typeof boardFor>) => [b.title, b.mission, b.action].join(" ");

describe.each([
  ["English", homeEn],
  ["Afrikaans", homeAf],
] as [string, HomeMessages][])("%s board", (_, m) => {
  it.each(PURPOSES)("%s: names the topic and opens the topic's own page", (purpose) => {
    const b = boardFor(view(purpose), topic, m);
    expect(b.mission).toContain("Common fractions");
    expect(b.target).toBe("/kids/topics/t-1");
    expect(b.title && b.action).toBeTruthy();
  });

  it("open work is offered as continuing, never forced", () => {
    expect(boardFor(view("teach", true), topic, m).title).toBe(m.invitation.resume.title);
  });

  it.each(SITUATIONS)("%s without an invitation: plain words and the six destinations", (s) => {
    const b = boardFor(
      { situation: s, invitation: null, choices: [], showsTestCard: false },
      null,
      m,
    );
    expect(b.target).toBe(DESTINATIONS_ANCHOR);
    expect(b.action).toBe(m.choose);
    expect(b.title && b.mission).toBeTruthy();
  });

  it("an invitation whose topic the child may not see falls back, never a pretend action", () => {
    expect(boardFor(view("teach"), null, m).target).toBe(DESTINATIONS_ANCHOR);
    expect(boardFor(null, null, m).title).toBe(m.noInvitation.unavailable.title);
  });

  it("no planner value, rest or difficulty wording ever reaches the child's board", () => {
    const all = [
      ...PURPOSES.map((p) => texts(boardFor(view(p), topic, m))),
      ...SITUATIONS.map((s) =>
        texts(
          boardFor({ situation: s, invitation: null, choices: [], showsTestCard: false }, null, m),
        ),
      ),
    ].join(" | ");
    // Internal values (plain words such as "holiday" are ordinary, reviewed wording).
    const internal = [...SITUATIONS, ...PURPOSES].filter((v) => v.includes("_"));
    for (const v of [...internal, "difficulty", "diagnose"]) expect(all).not.toContain(v);
    for (const word of [
      /struggl/i,
      /difficult/i,
      /wrong/i,
      /\brest/i,
      /mistake/i,
      /sukkel/i,
      /moeilik/i,
      /verkeerd/i,
      /\brus\b/i,
      /fout/i,
    ])
      expect(all).not.toMatch(word);
  });

  it("only test preparation talks about a test", () => {
    for (const p of PURPOSES.filter((x) => x !== "test_preparation"))
      expect(texts(boardFor(view(p), topic, m))).not.toMatch(/\btest|toets/i);
  });
});

it("English and Afrikaans have the same words for the same things", () => {
  const keys = (o: object): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === "object" ? keys(v).map((x) => `${k}.${x}`) : [k],
    );
  expect(keys(homeAf).sort()).toEqual(keys(homeEn).sort());
});

it("the six destinations carry the approved LE2 names", () => {
  expect(Object.values(homeEn.destinations)).toEqual([
    "Learn & Practise",
    "Exam Centre",
    "Homework Helper",
    "Wraggies World",
    "My Calendar",
    "My Progress",
  ]);
  expect(Object.values(homeAf.destinations)).toEqual([
    "Leer en oefen",
    "Eksamensentrum",
    "Huiswerkhulp",
    "Wraggies-wêreld",
    "My kalender",
    "My vordering",
  ]);
});

describe("LE2.21: with the draft mascot library", () => {
  const inviter = {
    id: "c-1",
    gradeNumber: 2,
    language: "en",
    nickname: "Lindi",
    day: "2027-03-01",
  };

  it.each(PURPOSES)("%s: the same place to go, in the mascot's words", (purpose) => {
    const plain = boardFor(view(purpose), topic, homeEn);
    const b = boardFor(view(purpose), topic, homeEn, inviter);
    expect(b.target).toBe(plain.target);
    // Grades 1 to 3: the page already says "Hi Lindi!", so the note does not repeat the name.
    expect(b.mascot).toEqual({ greeting: undefined, other: invitationsEn.other.young });
    const older = boardFor(view(purpose), topic, homeEn, { ...inviter, gradeNumber: 5 });
    expect(older.mascot?.greeting).toMatch(/^Lindi, /);
    expect(invitationsEn.words[purpose].young.map((w) => w.hook)).toContain(b.title);
    expect(plain.mascot).toBeUndefined();
  });

  it("open work uses the resume words; nothing to offer keeps the approved plain board", () => {
    const b = boardFor(view("teach", true), topic, homeEn, inviter);
    expect(invitationsEn.words.resume.young.map((w) => w.hook)).toContain(b.title);
    expect(boardFor(null, null, homeEn, inviter)).toEqual(boardFor(null, null, homeEn));
    expect(boardFor(view("teach"), null, homeEn, inviter).target).toBe(DESTINATIONS_ANCHOR);
  });
});
