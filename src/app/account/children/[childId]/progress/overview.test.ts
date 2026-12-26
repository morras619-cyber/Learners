import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { countedOf, workOf } from "@/dashboard/day-work";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { filterProgress } from "@/dashboard/progress-filter";
import { AboutNumbers, SeenChart, StatusNow, TestResults } from "./ProgressOverview";
import { requestsFirst } from "./ProgressParts";

vi.mock("server-only", () => ({}));

const item = (id: string, group: string) => ({ id, group, title: id, answers: [] });
const page = (over: object, language: "en" | "af" = "en") => {
  const p = {
    language,
    child: { id: "c", nickname: "Thabo" },
    subjects: [
      {
        code: "MATH",
        name: "Maths",
        items: [item("a", "alone"), item("b", "learning")],
        answers: [],
        practised: { done: 2, of: 19 },
      },
      {
        code: "NST",
        name: "Science",
        items: [item("c", "unknown")],
        answers: [],
        practised: { done: 1, of: 8 },
      },
    ],
    improved: [],
    work: [],
    lessons: [],
    tests: [],
    journeys: [],
    ...over,
  } as unknown as ParentProgress;
  return (
    renderToStaticMarkup(
      createElement(SeenChart, {
        p,
        counted: countedOf(
          workOf(p.subjects.flatMap((x) => x.answers.map((a) => ({ ...a, subject: x.code })))),
        ),
        none: "Too early to say.",
        all: "/all",
      }),
    ) +
    renderToStaticMarkup(createElement(TestResults, { p })) +
    renderToStaticMarkup(
      createElement(StatusNow, { p, nothing: "Nothing yet.", soFar: true, all: "/all" }),
    ) +
    renderToStaticMarkup(createElement(AboutNumbers, { p }))
  );
};

describe("the family page", () => {
  it("a child who needs the parent comes first; the others keep their order", () => {
    expect(requestsFirst(["a", "b", "c", "d"], (x) => x === "c")).toEqual(["c", "a", "b", "d"]);
    expect(requestsFirst(["a", "b"], () => false)).toEqual(["a", "b"]);
  });
});

describe("the pictures of the parent's dashboard (LE8.03, LE8.11, LE8.35)", () => {
  it("a bar for each subject, and every topic counted once in words", () => {
    const html = page({});
    // How little of the year's plan this is stands beside the bar (LE8.06).
    expect(html).toContain("2 of 19 topics practised");
    expect(html.match(/data-bar=/g)).toHaveLength(2);
    expect(html.match(/data-group=/g)).toHaveLength(3);
    // The bars are hidden from a screen reader, so each subject says its own numbers.
    expect(html).toContain("Can do alone: 1, Getting there: 1");
  });

  it("names a few topics and counts the rest; never names what is only unknown", () => {
    const needs = ["One", "Two", "Three", "Four", "Five"].map((x) => item(x, "needs"));
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items: needs, answers: [] }] });
    expect(html).toMatch(
      // The whole row is the link: easy to tap (LE8 touch targets).
      /data-group="needs"><a [^>]*href="\/all"(?:(?!<\/a>).)*One · Two \+3 more/,
    );
    const can = [{ code: "M", name: "M", items: [item("Length", "alone")], answers: [] }];
    expect(page({ subjects: can })).toContain(">Length<");
    expect(
      page({ subjects: [{ code: "M", name: "M", items: [item("Zed", "unknown")], answers: [] }] }),
    ).not.toContain(">Zed<");
  });

  it("draws one equal square for each topic or skill, so no group looks bigger than it is", () => {
    const items = [
      ...Array.from({ length: 8 }, (_, i) => item(`a${i}`, "alone")),
      item("n", "needs"),
    ];
    const html = page({ subjects: [{ code: "M", name: "M", items, answers: [] }] });
    expect(html.match(/data-square="alone"/g)).toHaveLength(8);
    expect(html.match(/data-square="needs"/g)).toHaveLength(1);
    expect(html).not.toMatch(/flex-grow/);
  });

  it("'we don't know yet' says why in sight, not only behind a fold", () => {
    const seen = page({}).split("<details")[0];
    expect(seen).toContain("We need more answers alone, on more than one day.");
  });

  it("the footnote on fractions stands under the subject it is about only", () => {
    const items = [{ ...item("Halves", "alone"), steps: true }];
    const html = page({
      subjects: [
        { code: "MATH", name: "Maths", items, answers: [] },
        { code: "NST", name: "Science", items: [item("Food", "alone")], answers: [] },
      ],
    });
    const [, maths, nst] = html.split("data-bar=");
    expect(maths).toContain("Fractions are counted skill by skill.");
    expect(nst).not.toContain("Fractions are counted skill by skill.");
  });

  it("with too little evidence: says so, and never draws or claims a change", () => {
    const html = page({});
    expect(html).toContain("Nothing to show here yet");
    expect(html).toContain("Too early to say.");
    expect(html).not.toContain('data-testid="gain"');
    expect(html).toContain("a line could show a change that is not real");
  });

  it("shows a skill on the steps that were seen, each with its own day", () => {
    const gain = {
      subject: "MATH",
      title: "Adding fractions",
      day: "2026-12-10",
      aloneOn: "2026-12-10",
    };
    const alone = page({ improved: [{ ...gain, level: "can_do_alone" }] });
    expect(alone).toContain('data-level="now"');
    const filled = (html: string) =>
      html.split('data-testid="gain"')[1].split("sr-only")[0].match(/✓/g)?.length;
    expect(filled(alone)).toBe(1);
    expect(alone).toContain("Adding fractions: Thabo has now shown this alone");
    const later = page({
      improved: [{ ...gain, level: "remembers_it", aloneOn: "2026-12-01" }],
    });
    expect(later).toContain('data-level="later"');
    expect(filled(later)).toBe(2);
    expect(later).toMatch(/0?1 Dec/);
    expect(later).toContain("still remembered it at a later check");
    expect(later).toMatch(
      /has now shown this alone \(0?1 Dec[^)]*\)\. Adding fractions: Thabo still/,
    );
    // It was never seen that the child could not do it, so nothing says so (LE8 section 6).
    for (const html of [alone, later])
      expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/improve|better|not yet/i);
  });

  it("never draws a lesson as 'better': which answers may be compared waits for a teacher (371)", () => {
    const record = {
      verdict: "improved_after_teaching",
      taughtAt: new Date("2026-12-01"),
      before: { right: 1, answers: 6 },
      anotherDay: { right: 3, answers: 3 },
    };
    const html = page({ lessons: [{ subject: "MATH", title: "Adding fractions", record }] });
    expect(html).not.toMatch(/better|1\/6|3\/3/i);
  });

  it("a child the Brain does not follow step by step sees the answers, never 'too early'", () => {
    const answers = [
      { at: new Date("2026-12-01"), correct: true, own: true },
      { at: new Date("2026-12-01"), correct: false, own: false },
    ];
    const maths = { code: "MATH", name: "Maths", items: [item("Length", "alone")], answers };
    const html = page({ subjects: [maths] });
    expect(html).toContain("only in Grade 6 fractions for now");
    // Not true of a child who is being taught in steps.
    const taught = page({ subjects: [maths], journeys: [{ title: "Adding to 5" }] });
    expect(taught).not.toContain("only in Grade 6 fractions");
    expect(taught).toContain('data-testid="answer-bars"');
    expect(html).toContain('data-testid="answer-bars"');
    expect(html).toContain("1 of 1 right");
    // Answers and a status stand near each other: never cause and effect, never a school mark.
    expect(html).toContain("All questions so far");
    expect(html).toContain("Not a school mark.");
    expect(html).toContain("0 of 1 right");
    const alone = page({ subjects: [{ ...maths, answers: answers.slice(0, 1) }] });
    expect(alone).not.toContain("no answers");
    expect(html).not.toContain("Too early to say.");
    // A child who is followed: the steps, or that no skill is shown alone yet.
    const followed = page({
      subjects: [{ ...maths, items: [{ ...item("Halves", "learning"), steps: true }] }],
    });
    expect(followed).toContain("Grade 6 fractions so far");
    expect(followed).toContain("No skill shown alone yet");
    expect(followed).not.toContain('data-testid="answer-bars"');
  });

  it("a chosen period never says 'no skill shown alone yet' of a skill that can be done alone", () => {
    const items = [{ ...item("Halves", "alone"), steps: true }];
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items, answers: [] }] });
    expect(html).toContain("No skill newly shown alone");
    expect(html).not.toContain("No skill shown alone yet");
    expect(html).toContain("Fractions are counted skill by skill.");
  });

  it("nor when this week held only another, weaker skill (through the real filter)", () => {
    const worked = (day: string) => [
      { at: new Date(`${day}T08:00:00Z`), correct: true, own: true },
    ];
    const items = [
      { ...item("Halves", "alone"), steps: true, answers: worked("2026-12-01") },
      { ...item("Mixed", "learning"), steps: true, answers: worked("2026-12-23") },
    ];
    const before = {
      language: "en",
      child: { id: "c", nickname: "Thabo" },
      subjects: [{ code: "MATH", name: "Maths", items, answers: items.flatMap((x) => x.answers) }],
      improved: [
        {
          subject: "MATH",
          title: "Halves",
          day: "2026-12-01",
          level: "can_do_alone",
          aloneOn: null,
        },
      ],
      work: [],
      lessons: [],
      tests: [],
      journeys: [],
    } as unknown as ParentProgress;
    const p = filterProgress(before, { subject: null, period: "week" }, "2026-12-25");
    expect(p.subjects[0].items.map((x) => x.title)).toEqual(["Mixed"]);
    const html = renderToStaticMarkup(
      createElement(SeenChart, {
        p,
        counted: countedOf([]),
        before,
        period: true,
        none: "Too early.",
        all: "/all",
      }),
    );
    expect(html).toContain("No skill newly shown alone");
    expect(html).toContain("Choose “All so far” to see what was shown alone before.");
    expect(html).not.toContain("No skill shown alone yet");
  });

  it("says it when a skill shown alone went back, and gives 'getting there' no rising arrow", () => {
    const items = [{ ...item("Halves", "learning"), steps: true, slippedSince: "2026-12-09" }];
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items, answers: [] }] });
    expect(html).toMatch(/Halves: shown alone on 0?9 Dec[^<]*, but not in the latest answers\./);
    expect(html).not.toMatch(/[↗↑]/);
  });

  it("never hides a later check that was not all right", () => {
    const items = [{ ...item("Halves", "alone"), notYetLater: "2026-12-09" }];
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items, answers: [] }] });
    expect(html).toMatch(/Halves: not all right yet at a later check \(0?9 Dec/);
  });

  it("more skills than fit: a link to all of them", () => {
    const g = (n: number) => ({
      subject: "MATH",
      title: `S${n}`,
      day: "2026-12-10",
      aloneOn: "2026-12-10",
      level: "can_do_alone",
    });
    expect(page({ improved: [1, 2, 3, 4, 5].map(g) })).toMatch(
      /href="\/all#msg-improved"[^>]*>3 more skills shown alone/,
    );
  });

  describe("practice tests side by side (LE8 section 6: results without a claimed trend)", () => {
    const test = (id: string, marks: number, day: string, over = {}) => ({
      id,
      subject: "MATH",
      subjectName: "Maths",
      at: new Date(`${day}T10:00:00Z`),
      marks,
      of: 20,
      waiting: 0,
      metBefore: 0,
      ...over,
    });

    it("shows only the latest result, a lower one too: nothing to compare it with, no trend", () => {
      const html = page({ tests: [test("a", 15, "2026-12-01"), test("b", 9, "2026-12-08")] });
      expect(html.match(/data-testid="test-result"/g)).toHaveLength(1);
      expect(html).toContain("9/20");
      expect(html).not.toContain("15/20");
      expect(html).toContain("width:45%");
      expect(html).toContain("Latest practice test");
      expect(html).toContain("Maths, practice test on");
      expect(html).toContain("See all practice tests");
      // Not inside the card about what the child can now do.
      expect(html.indexOf("tests-chart")).toBeGreaterThan(html.indexOf("</section>"));
      expect(html).toContain("/account/children/c/tests/b");
      // No line, no verdict about the change, and no percentage in words.
      expect(html).not.toMatch(/<svg|<polyline|<path/);
      const words = html.replace(/style="[^"]*"/g, "");
      expect(words).not.toMatch(/%|dropped|went down|went up|worse/i);
    });

    it("says when questions were not new to the child, and never calls them all different", () => {
      const html = page({
        tests: [test("a", 15, "2026-12-01"), test("b", 9, "2026-12-08", { metBefore: 2 })],
      });
      expect(html).toContain("2 questions in the latest test were not new to your child.");
      expect(html).not.toMatch(/different questions|done alone/i);
    });

    it("leaves out a test whose marks are not final, and says so", () => {
      const html = page({ tests: [test("a", 4, "2026-12-01", { waiting: 2 })] });
      expect(html).not.toContain('data-testid="test-result"');
      expect(html).toContain("1 test has written answers for you to check.");
    });

    it("shows the subject tested last, and links to the rest", () => {
      const nst = { subject: "NST", subjectName: "Science" };
      const many = [1, 2, 3, 4, 5, 6].map((n) => test(`m${n}`, n, `2026-12-0${n}`));
      const html = page({ tests: [...many, test("n", 12, "2026-12-09", nst)] });
      expect(html).toContain("/tests/n");
      expect(html).toContain("Science");
      expect(html).not.toContain("/tests/m6");
      expect(html).toContain("Also tested: Maths.");
      expect(html).toContain("See all practice tests");
    });

    it("no tests: no empty picture", () => {
      expect(page({})).not.toContain("tests-chart");
    });
  });

  it("nothing practised: no picture and no chart talk; Afrikaans has its own words", () => {
    const html = page({ subjects: [] });
    expect(html).toContain("Nothing yet.");
    expect(html).not.toContain("data-bar=");
    expect(html).not.toContain("over-time");
    expect(page({}, "af")).toContain("Hoe dit nou staan");
  });
});
