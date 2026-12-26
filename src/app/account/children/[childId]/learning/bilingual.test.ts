/**
 * OQ346: the parent's learning page works in English and in Afrikaans. The real components are
 * rendered with made-up data: every outcome a parent can meet, on an old "v4.3" journey and on a
 * "v4.3-b51" one. The Afrikaans page shows no English, and the same facts and numbers.
 * That real stored journeys reach this page the same way is in bilingual.db.test.ts.
 * Whether the Afrikaans reads well is NOT OBSERVABLE here (language review).
 */
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
// The next-engine test view (never in the real app) reads the app's settings: not needed here.
vi.mock("./EngineTestView", () => ({ EngineTestView: () => null }));
// The switch that keeps the choice (INTELLIGENT_HOME) needs a request; it has its own test in
// src/app/account/parent-language.db.test.ts. Here the plain ?lang links are shown and tested.
vi.mock("@/components/ParentLanguage", () => ({ ParentLanguageSwitch: () => null }));
vi.mock("@/lib/config", () => ({ getConfig: () => ({ intelligentHome: false }) }));

import { LearningDecisionKind } from "@/generated/prisma/enums";
import type { Level, Missing, NextStep } from "@/learning/brain";
import { parentUpdateOf, type ParentUpdateFacts } from "@/learning/engine/b51/parent-update";
import { B51_NOT_YET_NOTES, requestNoteOf } from "@/learning/engine/b51/review";
import { boxInAfrikaans } from "@/learning/engine/parent-box-af";
import type { ParentJourneyBox } from "@/learning/engine/parent-boxes";
import {
  MIX_UPS_AF,
  MIX_UP_UNKNOWN_AF,
  SKILL_NAMES_AF,
  skillNameAf,
} from "@/learning/engine/parent-content-af";
import {
  headsUpWords,
  journeyFocusWords,
  journeyForParent,
  type ParentDecision,
  type ParentJourneyInput,
} from "@/learning/engine/parent-words";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { ENGLISH, englishIn, numbersOf, partsOf, textsOf } from "./bilingual-check";
import type { JourneyBoxProps } from "./JourneyBox";
import { LearningView, type LearningViewProps } from "./LearningView";
import { pageWords } from "./page-words";

const CHILD = "Lwazi";
const TODAY = "2027-05-20";
const SKILL = { code: "FR6-ADDSUB", name: "Adding and subtracting fractions" };
const NAMES = [CHILD, "Wraggies"];

type MixUp = { code: string; parentText: string; doTogether: string };
const diagnostics = JSON.parse(readFileSync("data/diagnostics/grade6_fractions.json", "utf8")) as {
  misconceptions: MixUp[];
  skills: { code: string }[];
};
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const mixUpOf = (code: string) => diagnostics.misconceptions.find((m) => m.code === code)!;

const decision = (
  kind: LearningDecisionKind,
  note = "internal English note",
  laterCheck: number | null = null,
): ParentDecision => ({
  kind,
  decidedOn: new Date("2027-05-12T00:00:00Z"),
  evidence: [0, 1, 2],
  note,
  laterCheck,
  mixUpShown: null,
  practiceSessions: null,
});
const row = (o: Partial<ParentJourneyInput>): ParentJourneyInput => ({
  mixUp: MIX,
  basis: "misconception",
  episode: 1,
  phase: "practising",
  startedOn: new Date("2027-05-03T00:00:00Z"),
  nextDueOn: null,
  finished: false,
  closedReason: null,
  decisions: [],
  answers: [
    { day: 0, correct: true, helped: false, purpose: "after-explain" },
    { day: 2, correct: false, helped: false, purpose: "check" },
    { day: 5, correct: true, helped: false, purpose: "check" },
  ],
  observations: [{ seenOn: new Date("2027-05-09T10:00:00Z") }],
  observed: { answers: 6, right: 1, notSure: 2, from: "2027-05-01", to: "2027-05-02" },
  lessons: [{ day: 0, method: "A" }],
  ...o,
});

/** The English box, put together as parent-boxes.ts does (that file needs a database). */
function englishBox(
  r: ParentJourneyInput,
  o: {
    b51?: boolean;
    consent?: boolean;
    headsUp?: boolean;
    done?: ParentUpdateFacts["deliveries"];
  },
): ParentJourneyBox {
  const m = r.mixUp ? mixUpOf(r.mixUp) : undefined;
  const mixUpText = journeyFocusWords(r.basis, SKILL.name.toLowerCase(), m?.parentText ?? null);
  const view = journeyForParent(r, CHILD, TODAY);
  const box: ParentJourneyBox = {
    mixUpText,
    doTogether: m?.doTogether ?? "Work through a few examples together, away from the screen.",
    episode: r.episode,
    view,
    headsUp: o.headsUp ? headsUpWords(CHILD, SKILL.name, true) : null,
    ...(r.closedReason === "closed_at_request" && { closedAtRequest: true as const }),
  };
  if (!o.b51) return box;
  if (o.consent === false)
    return {
      ...box,
      headsUp: null,
      b51: true,
      view: view.parentAsked
        ? { ...view, parentAsked: null, next: "No new lessons on this part for now." }
        : view,
    };
  return {
    ...box,
    b51: true,
    update: parentUpdateOf({
      name: CHILD,
      skillName: SKILL.name,
      finding: mixUpText,
      deliveries: o.done ?? [],
      reviews: [],
      next: null,
      phase: r.phase,
      finished: r.finished,
      requested: r.decisions.some((d) => d.kind === "parent_suggested"),
      confirmedBefore: r.decisions.some((d) => d.kind === "independent_confirmed"),
      closedAtRequest: r.closedReason === "closed_at_request",
      before: { answers: 6, right: 1 },
      answers: r.answers,
    }),
  };
}

const at = new Date("2027-05-28T10:00:00Z");
/** A made-up Brain conclusion for the skill that shows every line of the page. */
const brain = (
  level: Level,
  missing: Missing[],
  next: NextStep,
  over: Partial<FractionsSkillBrain["understanding"]> = {},
  none = false,
) =>
  ({
    ...SKILL,
    skillId: "s1",
    childName: "x",
    childNameAf: "x",
    activity: none
      ? {
          questionsAnswered: 0,
          days: 0,
          lessonsRead: 0,
          triesAfterHelp: 0,
          hintsOpened: 0,
          answersShown: 0,
        }
      : {
          questionsAnswered: 23,
          days: 4,
          lessonsRead: 2,
          triesAfterHelp: 1,
          hintsOpened: 3,
          answersShown: 1,
        },
    evidence: {
      independent: none ? { answers: 0, right: 0, days: 0 } : { answers: 12, right: 9, days: 3 },
      supported: none ? { answers: 0, right: 0 } : { answers: 11, right: 7 },
    },
    understanding: {
      level,
      missing,
      pattern: "none",
      sure: "fairly_sure",
      history: [
        { day: "2027-05-04", level: "getting_it" },
        { day: "2027-05-18", level },
      ],
      laterCheck: { day: "2027-05-17", right: 4, of: 5, passed: true },
      ...over,
    },
    next,
    input: { history: { answers: [], helpTries: [], sessions: [] }, familiar: [], now: at },
  }) as unknown as FractionsSkillBrain;

function page(
  language: "en" | "af",
  o: {
    skill: FractionsSkillBrain | null;
    journeys: JourneyBoxProps[];
    elsewhere?: boolean;
    homeOff?: boolean;
  },
) {
  const af = language === "af";
  const props: LearningViewProps = {
    language,
    child: { id: "c1", nickname: CHILD },
    topics: o.skill
      ? [{ id: "t1", title: af ? "Gewone breuke" : "COMMON FRACTIONS", skills: [o.skill] }]
      : [],
    others: o.elsewhere
      ? [
          {
            code: "DEC6-COMPARE",
            name: af ? skillNameAf("DEC6-COMPARE") : "Comparing decimals and their place value",
            journeys: o.journeys,
          },
        ]
      : [],
    journeysOf: () => (o.elsewhere ? [] : o.journeys),
    showsDraft: true,
    oneNextStep: !o.homeOff,
    pretendDay: async () => {},
  };
  return renderToStaticMarkup(createElement(LearningView, props));
}

/** Both pages for one situation: no English in the Afrikaans; the same parts and numbers. */
function same(what: string, o: Parameters<typeof page>[1], rows: ParentJourneyInput[]) {
  const en = page("en", o);
  const af = page("af", {
    ...o,
    journeys: o.journeys.map((b, i) =>
      boxInAfrikaans(b, rows[i], { child: CHILD, skill: SKILL, today: TODAY }),
    ),
  });
  expect(englishIn(af, en, NAMES), what).toEqual([]);
  expect(af, what).not.toContain("internal English note");
  expect(partsOf(af), what).toEqual(partsOf(en));
  expect(numbersOf(textsOf(af)), what).toEqual(numbersOf(textsOf(en)));
  // As many pieces of text, so nothing is left out (the Afrikaans adds its draft note).
  expect(textsOf(af).length, what).toBe(textsOf(en).length + 1);
  return { en: textsOf(en).join(" "), af: textsOf(af).join(" ") };
}
const READY = brain("getting_it", [], { step: "practise_alone" });
const box = (what: string, r: ParentJourneyInput, o: Parameters<typeof englishBox>[1] = {}) =>
  same(what, { skill: READY, journeys: [englishBox(r, o)] }, [r]);

const DONE = [
  { strategy: "explanation-A@1", level: "participation" },
  { strategy: "explanation-B@1", level: "participation" },
] as const;
const ASK = "explanations A and B have not worked; there is no earlier step to go back to";

describe("the check itself", () => {
  it("would notice an English sentence, an English word and a different number", () => {
    const en = "<p>Nothing for you to do now.</p><p>4 of 5</p>";
    expect(englishIn(en, en, [])).not.toEqual([]);
    expect(englishIn("<p>Doen die lesson nou</p>", en, [])).not.toEqual([]);
    expect(englishIn("<p>U hoef nou niks te doen nie.</p>", en, [])).toEqual([]);
    expect(numbersOf(textsOf(en))).not.toEqual(numbersOf(["4 van 6"]));
  });
});

describe("one next step for a skill with a journey (LE9), with the homepage switch only", () => {
  const r = row({ phase: "explaining", decisions: [decision("explanation_worked")] });
  const o = { skill: READY, journeys: [englishBox(r, {})] };
  const NEXT = 'data-testid="next"';
  it("on: only the journey says what is next; off: the page as released", () => {
    expect(page("en", o)).not.toContain(NEXT);
    expect(page("en", { ...o, homeOff: true })).toContain(NEXT);
    expect(page("en", { skill: READY, journeys: [] })).toContain(NEXT);
  });
});

describe("a request for a grown-up (review of d4dfd93), with the homepage switch only", () => {
  const r = row({ phase: "revising", decisions: [decision("parent_suggested", ASK)] });
  it.each([true, false])(
    "stands above every topic and names its skill (elsewhere: %s)",
    (elsewhere) => {
      const html = page("en", {
        skill: READY,
        journeys: [englishBox(r, { b51: true, done: [...DONE] })],
        elsewhere,
      });
      const asked = html.indexOf('data-testid="ask-first"');
      expect(asked).toBeGreaterThan(0);
      expect(asked).toBeLessThan(html.indexOf('data-testid="brain-skill"'));
      expect(html.match(/data-testid="ask-first"/g)).toHaveLength(1);
      const box = html.slice(asked, asked + 700);
      expect(box).toContain(elsewhere ? "Comparing decimals" : SKILL.name);
      // The same action as the short line on "How it is going": the teacher, not a lesson at home.
      expect(box).toContain("teacher");
    },
  );
  it("a skill that needs more teaching says so in the same words as 'How it is going'", () => {
    const needs = (pattern: string) =>
      page("en", {
        skill: brain("getting_it", [], { step: "practise_alone" }, { pattern } as never),
        journeys: [],
      });
    expect(needs("pattern")).toContain("Needs more teaching");
    expect(needs("none")).not.toContain("Needs more teaching");
  });
});

describe.each([
  ["v4.3", false],
  ["v4.3-b51", true],
])("every outcome in both languages, %s journey", (_, b51) => {
  it("not yet known", () => {
    const thin = b51 ? B51_NOT_YET_NOTES.thin : "still improving; not yet confirmed";
    const r = row({
      phase: "finished",
      finished: true,
      decisions: [decision("not_yet_confirmed", thin)],
    });
    const t = box("not yet known", r, { b51 });
    expect(t.en).toContain("know yet whether Lwazi can do this without help");
    expect(t.af).toMatch(/[Oo]ns weet nog nie of Lwazi dit sonder hulp kan doen nie/);
  });

  it("taught", () => {
    const r = row({ phase: "explaining", decisions: [decision("explanation_worked")] });
    const t = box("taught", r, { b51, done: DONE.slice(0, 1), headsUp: true });
    expect(t.af).toContain("Lwazi leer dit nou: 'n kort les");
    expect(t.af).toContain("Net om u te laat weet");
    if (b51)
      expect(t.af).toContain("'n Eerste verduideliking, en Lwazi het daarna vrae beantwoord.");
  });

  it("can do it alone", () => {
    const r = row({
      phase: "waiting_for_later_check",
      nextDueOn: new Date("2027-05-28T00:00:00Z"),
      decisions: [decision("independent_confirmed")],
    });
    const t = box("alone", r, { b51, done: DONE });
    expect(t.en).toContain("2 of 3 new questions right, on 3 days");
    expect(t.af).toContain("2 uit 3 nuwe vrae reg, op 3 dae");
    expect(t.af).toContain("'n Kort toets vanaf Vrydag 28 Mei, sonder wenke.");
  });

  it("remembered", () => {
    const r = row({
      phase: "finished",
      finished: true,
      decisions: [decision("independent_confirmed"), decision("remembered", "x", 2)],
    });
    expect(box("remembered", r, { b51 }).af).toContain("By die toets ná drie weke");
  });

  it("forgotten", () => {
    const r = row({ phase: "revising", decisions: [decision("forgotten", "x", 1)] });
    const { af } = box("forgotten", r, { b51 });
    expect(af).toContain("By die toets ná een week");
    expect(af).toContain("kon Lwazi dit nog nie sonder hulp doen nie. Dit is normaal");
  });

  it("request for help", () => {
    const r = row({
      phase: "finished",
      finished: true,
      decisions: [decision("switched_method"), decision("parent_suggested", ASK)],
    });
    const { en, af } = box("request", r, { b51, done: DONE });
    expect(en.includes("A request for help")).toBe(b51);
    expect(af.includes("'n Versoek om hulp")).toBe(b51);
    expect(af.includes("Help asseblief hiermee")).toBe(!b51);
    expect(af).not.toContain("U hoef nou niks te doen nie");
  });

  it("stopped: the questions changed, or another part asked for help", () => {
    const changed = row({ closedReason: "questions_changed" });
    expect(box("changed", changed, { b51 }).af).toContain("Vroeg gestop");
    const other = row({ phase: "finished", finished: true, closedReason: "closed_at_request" });
    const { af } = box("closed at request", other, { b51 });
    expect(af).toContain("Ons laat hierdie deel eers rus");
    expect(af).not.toContain("U hoef nou niks te doen nie");
  });
});

describe("a skill with a teaching journey speaks with one voice (LE9 walk-through)", () => {
  const r = row({
    phase: "finished",
    finished: true,
    decisions: [decision("switched_method"), decision("parent_suggested", ASK)],
  });
  const teach = brain("getting_it", [], { step: "teach" });
  it.each(["en", "af"] as const)("no second 'next', and what is not counted is said: %s", (l) => {
    const b = englishBox(r, { b51: true, done: DONE });
    const boxed =
      l === "en" ? b : boxInAfrikaans(b, r, { child: CHILD, skill: SKILL, today: TODAY });
    const html = page(l, { skill: teach, journeys: [boxed] });
    expect(html).not.toContain('data-testid="next"');
    expect(html).toContain(
      l === "en"
        ? "Questions in teaching sittings are not counted here."
        : "Vrae in lesse waarin ons saam leer, word nie hier getel nie.",
    );
  });
  it("without a journey the page keeps its own next step, and no such line", () => {
    const html = page("en", { skill: teach, journeys: [] });
    expect(html).toContain('data-testid="next"');
    expect(html).not.toContain("teaching sittings");
  });
});

describe("consent withdrawn (v4.3-b51)", () => {
  it("the request, the update and the heads-up stay hidden in Afrikaans too", () => {
    const r = row({
      phase: "finished",
      finished: true,
      decisions: [decision("parent_suggested", ASK)],
    });
    const { af } = box("withdrawn", r, { b51: true, consent: false, headsUp: true });
    expect(af).toContain("Vir nou geen nuwe lesse oor hierdie deel nie.");
    for (const hidden of [
      "Versoek om hulp",
      "Help asseblief",
      "Probeer saam",
      "Sien hieronder",
      "Net om u",
    ])
      expect(af).not.toContain(hidden);
  });
});

describe("the engine's English notes never reach the Afrikaans page", () => {
  const policy = readFileSync("src/learning/engine/policy.ts", "utf8");
  const notes = [
    ...new Set([...policy.matchAll(/"([a-z][^"\n]{12,})"/g)].map((m) => m[1])),
    ...Object.values(B51_NOT_YET_NOTES),
    "a note written by a later version of the engine",
  ];
  it("every kind of conclusion with every note in policy.ts, and an unknown one", () => {
    expect(notes.length).toBeGreaterThan(40);
    for (const kind of Object.values(LearningDecisionKind))
      for (const note of notes) {
        const view = journeyForParent(
          row({ phase: "finished", finished: true, decisions: [decision(kind, note, 1)] }),
          CHILD,
          TODAY,
          "af",
        );
        // All it says (the label is a fixed key; the page's words for it are checked above).
        const text = [
          view.status,
          view.next,
          view.parentAsked,
          view.practice,
          ...view.timeline.flatMap((t) => [t.on, t.text]),
          ...view.seenElsewhere,
        ].join(" ");
        expect(text, `${kind}: ${note}`).not.toMatch(ENGLISH);
        expect(text, `${kind}: ${note}`).not.toContain(note);
        expect(text).not.toMatch(/sukkel|swak|bemeester|vergeet|misluk|faal|%/i);
      }
  });

  it("a kind of conclusion this page does not know gets a safe Afrikaans sentence", () => {
    const d = decision("something_new" as LearningDecisionKind);
    const { timeline } = journeyForParent(row({ decisions: [d] }), CHILD, TODAY, "af");
    expect(timeline[0].text).toMatch(/^Wraggies het hier 'n stap in Lwazi se leerwerk aangeteken/);
  });

  it("an update sentence or heads-up it does not recognise is replaced, not shown", () => {
    const r = row({});
    const en = englishBox(r, { b51: true, headsUp: true, done: DONE });
    en.update!.did.items = ["Something brand new in English."];
    en.headsUp = { ...en.headsUp!, doing: "Something brand new in English." };
    const af = boxInAfrikaans(en, r, { child: CHILD, skill: SKILL, today: TODAY });
    expect(af.update!.did.items).toEqual(["Nog 'n aktiwiteit hieroor."]);
    expect(JSON.stringify(af.headsUp)).not.toContain("brand new");
  });
});

describe("skill-gap, repeated and v4.5 journeys; journeys on other skills", () => {
  it("in both languages", () => {
    const gap = row({ basis: "skill_gap", mixUp: null, episode: 2, observations: [] });
    const { af } = box("skill gap", gap, { b51: true });
    expect(af).toContain(
      "Ons werk weer hieraan (keer 2): Oefen optelling en aftrekking van breuke;",
    );
    box("v4.5", row({ rulesVersion: "v4.5", decisions: [decision("explanation_worked")] }));
    same("elsewhere", { skill: null, elsewhere: true, journeys: [englishBox(gap, {})] }, [gap]);
    same("nothing", { skill: null, journeys: [] }, []);
  });
});

describe("the rest of the page: every level, missing step and next step", () => {
  const MISSING: Missing[] = [
    { need: "right_answers", have: 1, want: 4 },
    { need: "days_with_right_answers", have: 1, want: 2 },
    { need: "independent_answers", have: 2, want: 8 },
    { need: "independent_days", have: 1, want: 3 },
    { need: "kinds_of_question", have: 1, want: 2 },
    { need: "more_right_alone", right: 5, of: 10, wantRight: 8 },
    { need: "mix_up_to_grow_out_of", code: MIX },
    { need: "later_check", from: at, have: 0, want: 5 },
    { need: "later_check_again", from: at },
    { need: "transfer_questions" },
  ];
  const NEXT: NextStep[] = [
    { step: "find_out" },
    { step: "look_underneath" },
    { step: "teach" },
    { step: "practise_alone" },
    { step: "check_later", from: at, due: false },
    { step: "check_later", from: at, due: true },
    { step: "keep_strong" },
  ];
  it("in both languages, with the same numbers", () => {
    const LEVELS: Level[] = ["not_enough_evidence", "getting_it", "can_do_alone", "remembers_it"];
    for (const level of LEVELS)
      for (const next of NEXT)
        for (const pattern of ["none", "slips", "pattern"] as const)
          for (const sure of ["not_sure_yet", "fairly_sure", "quite_sure"] as const)
            same(
              `${level} ${next.step} ${pattern} ${sure}`,
              { skill: brain(level, MISSING, next, { pattern, sure }), journeys: [] },
              [],
            );
    same(
      "no work yet",
      { skill: brain("not_enough_evidence", [], NEXT[0], {}, true), journeys: [] },
      [],
    );
  });
});

describe("English content from the database has Afrikaans here", () => {
  it("a mix-up never reads as an instruction to do it wrong (no sentence starts with a verb)", () => {
    for (const [code, m] of Object.entries(MIX_UPS_AF))
      expect(m.parentText, code).toMatch(/^(Die verwarring is (om|oor) |Om |Wanneer |Die eerste )/);
  });

  it("the heading says it is a mix-up; without one it says what is practised", () => {
    const words = { en: pageWords("en").journey, af: pageWords("af").journey };
    expect(words.en.heading(1, "Adds.", true)).toBe("Teaching. The mix-up: Adds.");
    expect(words.en.heading(2, "Adds.", true)).toBe("Teaching again (time 2). The mix-up: Adds.");
    expect(words.en.heading(1, "Practising.", false)).toBe("Teaching: Practising.");
    const { af } = box(MIX, row({}));
    expect(af).toContain(`Ons werk hieraan. ${MIX_UPS_AF[MIX].parentText}`);
  });

  it("every mix-up: what it is and what to try together, with the same numbers", () => {
    for (const m of diagnostics.misconceptions) {
      const r = row({ mixUp: m.code, decisions: [decision("parent_suggested")] });
      const { af } = box(m.code, r);
      expect(MIX_UPS_AF[m.code], m.code).toBeDefined();
      expect(af).not.toContain(MIX_UP_UNKNOWN_AF);
    }
  });

  it("every skill that can have a journey", () => {
    const files = readdirSync("data/journeys").map(
      (f) => JSON.parse(readFileSync(`data/journeys/${f}`, "utf8")) as typeof diagnostics,
    );
    for (const s of [diagnostics, ...files].flatMap((f) => f.skills)) {
      expect(SKILL_NAMES_AF[s.code], s.code).toBeDefined();
      expect(SKILL_NAMES_AF[s.code]).not.toMatch(ENGLISH);
    }
    expect(skillNameAf("NEW-CODE", "Tel tot 10")).toBe("Tel tot 10");
    expect(skillNameAf("NEW-CODE")).toBe("hierdie vaardigheid");
  });

  it("question 300: a request about a mix-up that no longer shows says so in Afrikaans too", () => {
    const hard = (now: string | null) => {
      const note = requestNoteOf(ASK, { first: MIX, now });
      const r = row({ decisions: [decision("parent_suggested", note)] });
      const en = englishBox(r, { b51: true, done: [...DONE] });
      return boxInAfrikaans(en, r, { child: CHILD, skill: SKILL, today: TODAY }).update!.hard.text;
    };
    const first = MIX_UPS_AF[MIX].parentText;
    expect(hard("NO_COMMON_DENOMINATOR")).toContain(`Eers was dit: ${first}`);
    expect(hard("NO_COMMON_DENOMINATOR")).toContain(MIX_UPS_AF.NO_COMMON_DENOMINATOR.parentText);
    expect(hard(null)).toContain("Ons weet nog nie hoekom nie.");
    expect(hard("BRAND_NEW")).toContain(MIX_UP_UNKNOWN_AF);
    // Control: a request that reconsidered nothing names only its own mix-up.
    const r = row({ decisions: [decision("parent_suggested", ASK)] });
    const en = englishBox(r, { b51: true, done: [...DONE] });
    const af = boxInAfrikaans(en, r, { child: CHILD, skill: SKILL, today: TODAY });
    expect(af.update!.hard.text).toBe(first);
  });

  it("a mix-up with no Afrikaans yet says so, never in English", () => {
    const r = row({ mixUp: "BRAND_NEW" });
    const en = { ...englishBox(row({}), {}), mixUpText: "Does something new." };
    const af = boxInAfrikaans(en, r, { child: CHILD, skill: SKILL, today: TODAY });
    expect(af.mixUpText).toBe(MIX_UP_UNKNOWN_AF);
  });
});

describe("choosing the language", () => {
  it("each page links to the other, and says which it is", () => {
    const o = { skill: READY, journeys: [] };
    expect(page("en", o)).toContain('href="/account/children/c1/learning?lang=af"');
    expect(page("af", o)).toContain('href="/account/children/c1/learning"');
    expect(page("af", o)).toContain("Prototipe");
    expect(page("en", o)).not.toContain("wording-note");
  });
});
