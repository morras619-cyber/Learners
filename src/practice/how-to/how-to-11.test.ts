/** The oldest lessons: the child decides something in both ways, not only "Next". */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { seededRng } from "../numbers";
import { actsFor, asksIn, handsOn, maxScreens, screensOf } from "./act";
import { howToLesson } from "./index";
import { both, lessons, plain, seen } from "./test-lessons";

describe.each(["word-problem"])("%s", (kind) => {
  it("almost every way asks something, and no way is too long", () => {
    let ways = 0;
    const bare: string[] = [];
    for (const { own, lesson, row } of lessons(kind, 8)) {
      const h = handsOn(lesson.steps, row.grade, true, String(own.answer), lesson.another);
      both(lesson).forEach((steps, second) => {
        const acts = actsFor(steps, row.grade, { yours: true, ask: asksIn(h, second === 1) });
        ways++;
        const about = `Grade ${row.grade} way ${second + 1}: ${lesson.prompt} / ${own.prompt}`;
        if (!acts.some((a) => a?.kind === "pick")) bare.push(about);
        expect(screensOf(acts), about).toBeLessThanOrEqual(maxScreens(row.grade));
        expect(steps.length, about).toBeLessThanOrEqual(7);
      });
    }
    // Nothing is asked where one of the choices would be the child's own answer.
    expect(bare.length / ways, bare.slice(0, 12).join("\n")).toBeLessThan(0.1);
  });
});

describe("bigger stories (× and ÷ beyond the times tables)", () => {
  it("the second way sees the story in another picture, before anything is worked out", () => {
    let big = 0;
    for (const { lesson, row, lang } of lessons("word-problem", 20)) {
      const story = plain(lesson.prompt);
      const times = /bags with|sakkies met|pens at|penne teen/.test(story);
      const share = /shared|gedeel/.test(story);
      const ns = (story.match(/\d+(?: \d{3})*/g) ?? []).map((x) => Number(x.replace(/ /g, "")));
      const [a, b] = ns;
      const beyond = times ? a > 10 || b > 10 : b > 10 || a / b > 10;
      if (row.grade < 4 || !(times || share) || !beyond) continue;
      big++;
      const about = `${lang} Grade ${row.grade}: ${story}`;
      const [first, second] = both(lesson);
      // The story's own picture: every number on it is a number of the story, or "?" for what is asked.
      const picture = second[0].before;
      expect(picture?.kind, about).toBe("drawn");
      if (picture?.kind !== "drawn") continue;
      expect(plain(picture.alt), about).toContain(String(Math.max(...ns)).slice(-3));
      const written = seen({ ...picture, lit: 2 }).flatMap((p) =>
        p.is === "text" ? [plain(p.t).replace(/^R/, "")] : [],
      );
      expect(written, about).toContain("?");
      const k = times ? a : b;
      const boxes = Array.from({ length: k }, (_, i) => String(i + 1));
      for (const t of written)
        if (t !== "?" && t !== "…")
          expect([...boxes, ...ns.map(String)], `${about} / ${t}`).toContain(t.replace(/ /g, ""));
      // The answer itself is not on it, and the child decides what is known and what is looked for.
      const answer = plain(lesson.answer).replace(/ /g, "");
      if (!boxes.includes(answer)) expect(written, about).not.toContain(plain(lesson.answer));
      expect(second[0].choose, about).toBeDefined();
      const asked = (steps: typeof first) =>
        steps.flatMap((x) => (x.choose ? [plain(x.choose.question)] : []));
      const twice = asked(second).filter((q) => asked(first).includes(q));
      expect(twice, about).toEqual([]);
      // The sum never turns round, and a list is never made for the bags, without saying so.
      const [p, q] = plain(lesson.prompt).match(/\d+(?: \d{3})*/g) ?? [];
      const says = second.map((x) => plain(x.say));
      const at = says.findIndex((x) =>
        times
          ? x.includes(`${q} × ${p}`) || / (?:list for|lys vir) /.test(x)
          : /How many times|Hoeveel keer/.test(x),
      );
      if (
        at >= 0 &&
        times &&
        p !== q &&
        !new RegExp(` (?:list for|lys vir) ${q}\\.`).test(says[at])
      )
        expect(says[at], about).toContain(
          `: ${p} × ${q} is ${lang === "en" ? "the same" : "dieselfde"} as ${q} × ${p}.`,
        );
      // "How many times 14 makes 210?" is a round of sharing: 1 for each child.
      if (at >= 0 && share) expect(says[at], about).toMatch(/^(Give each|Gee elke) /);
      expect(says.join(" "), about).not.toMatch(/Another way|'n Ander manier/);
      // Both ways end with the same sum, worked out differently.
      const works = (steps: typeof first) => steps.map((x) => plain(x.say)).join("\n");
      expect(works(second), about).not.toBe(works(first));
    }
    expect(big).toBeGreaterThan(60);
  });

  it("never turns the sum or the sharing round without saying so, also for 10 and 100", () => {
    let turned = 0;
    let shared = 0;
    for (const lang of ["en", "af"])
      for (const [prompt, op] of [
        ["There are 10 bags with 12 beads in each bag.", "×"],
        ["Sipho buys 100 pens at R14 each.", "×"],
        ["150 oranges are shared equally between 10 children.", "÷"],
        ["R4 200 is shared equally between 100 friends.", "÷"],
        ["462 sweets are shared equally between 21 children.", "÷"],
      ] as const)
        for (let seed = 1; seed <= 20; seed++) {
          const m = messagesFor(lang);
          const [a, b] = (prompt.match(/\d+(?: \d{3})*/g) ?? []).map((n) =>
            Number(n.replace(/ /g, "")),
          );
          const lesson = howToLesson("word-problem", {
            own: {
              prompt,
              answer: String(op === "×" ? a * b : a / b),
              says: [m.mq.whatHappens(op)],
            },
            params: { max: 9999 },
            grade: 5,
            rng: seededRng(seed),
            m,
            h: howToMessagesFor(lang),
          });
          expect(lesson, prompt).not.toBeNull();
          const [first, second] = both(lesson!).map((way) => way.map((x) => plain(x.say)));
          const [p, q] = plain(lesson!.prompt).match(/\d+(?: \d{3})*/g) ?? [];
          const about = [lesson!.prompt, ...second].join("\n");
          if (op === "×") {
            const at = second.findIndex((x) => x.includes(`${q} × ${p}`));
            if (at < 0) continue;
            turned++;
            expect(second[at], about).toMatch(/^(Turn it round|Draai dit om): /);
          } else {
            const link = /(?:Give each|Gee elke) \S+ R?1: (?:that takes|dit vat) R?/;
            for (const way of [first, second]) {
              const at = way.findIndex((x) =>
                /groups of|groepe van|How many times|Hoeveel keer/.test(x),
              );
              if (at < 0) continue;
              shared++;
              expect(way[at], about).toMatch(new RegExp(link.source + q));
            }
          }
        }
    expect(turned).toBeGreaterThan(20);
    expect(shared).toBeGreaterThan(60);
  });
});
