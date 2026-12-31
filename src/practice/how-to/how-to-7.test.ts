/**
 * The seventh set of draft lessons: counting on, comparing, place value, rounding off, odd and
 * even, tallies, units, the order of a sum, the 24-hour clock and the names of angles.
 * The answer of every example is worked out again here, from its question.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { UNITS } from "@/homework/kinds";
import { seededRng } from "../numbers";
import { howToLesson } from "./index";
import { placeNames } from "./kit";
import { actsFor, asksIn, handsOn } from "./act";
import { ROWS, both, lessons, plain, said, value, type Made } from "./test-lessons";

const nums = (t: string) =>
  [...plain(t).matchAll(/\d+(?: \d{3})*/g)].map((x) => Number(x[0].replace(/ /g, "")));
const all = (l: Made["lesson"]) => both(l).map(said).join("\n");
/** Examples made, of the questions asked, with `times` a level. */
const asked = (kind: string, times: number) =>
  ROWS.filter((r) => r.templateKey === kind).length * 3 * times * 2;

const SET_7 = [
  "count-on",
  "compare-collections",
  "compare-numbers",
  "place-value",
  "round-off",
  "odd-even",
  "tally",
  "convert-units",
  "order-of-operations",
  "time-24h",
  "angle-type",
];

describe("the seventh set", () => {
  it.each(SET_7)("%s: nearly every question has a lesson, and nobody waits for it", (kind) => {
    const start = performance.now();
    let made = 0;
    for (const { own, lesson } of lessons(kind, 12)) {
      made++;
      expect(lesson.prompt).not.toBe(own.prompt);
    }
    // 1 kg = □ g and exact halves of a unit may have no other example.
    expect(made / asked(kind, 12)).toBeGreaterThan(0.95);
    // Once a search inside a search took minutes. An ordinary lesson takes about 1 ms.
    expect((performance.now() - start) / made).toBeLessThan(150);
  });

  it("count-on: the same step and direction, and the next number is right", () => {
    for (const { own, lesson } of lessons("count-on", 20)) {
      const row = (t: string) => nums(t.split("\n")[1]);
      const [a, b, c] = row(own.prompt);
      const [p, q, r] = row(lesson.prompt);
      expect(q - p).toBe(b - a);
      expect(r - q).toBe(c - b);
      expect(value(lesson.answer)).toBe(r + (r - q));
    }
  });

  it("place-value: the digit in the same column, and not a unit digit unless it is one", () => {
    for (const { own, lesson } of lessons("place-value", 20)) {
      expect(String(value(lesson.answer)).length).toBe(String(value(String(own.answer))).length);
      const [digit, n] = nums(lesson.prompt);
      const size = value(lesson.answer);
      expect(size % 10 ** Math.floor(Math.log10(size))).toBe(0);
      expect(Math.floor(n / (size / digit)) % 10).toBe(digit);
    }
  });

  it("round-off: to the same unit, up or down as it should be", () => {
    for (const { own, lesson } of lessons("round-off", 20)) {
      const [n, unit] = nums(lesson.prompt);
      expect(unit).toBe(nums(own.prompt)[1]);
      expect(value(lesson.answer)).toBe(Math.floor(n / unit + 0.5) * unit);
      const five = lesson.steps.at(-1)!.say;
      if (n % unit)
        expect(plain(five)).toMatch(/Exactly halfway\? Round up|Presies in die middel\? Rond op/);
    }
  });

  it("odd-even: both an odd and an even number, so the example does not point at one", () => {
    for (const { lesson, lang } of lessons("odd-even", 20)) {
      const [a, b] = nums(lesson.prompt);
      expect((a + b) % 2, lesson.prompt).toBe(1);
      const words = lang === "af" ? [/\bewe\b/i, /\bonewe\b/i] : [/\beven\b/i, /\bodd\b/i];
      for (const way of both(lesson)) for (const w of words) expect(said(way)).toMatch(w);
    }
  });

  it("convert-units: the same two units in the same direction, and the right number", () => {
    for (const { own, lesson } of lessons("convert-units", 12)) {
      const read = (t: string) => /^([\d /]+) (\S+) = □ (\S+)$/.exec(plain(t).split("\n").at(-1)!)!;
      const [, amount, from, to] = read(lesson.prompt);
      expect([from, to]).toEqual(read(own.prompt).slice(2));
      const unit = Object.values(UNITS).find(
        (u) => [from, to].sort().join() === [u.big, u.small].sort().join(),
      )!;
      const part = /(\d+)\/(\d+)/.exec(amount);
      const whole = nums(amount.replace(/\d+\/\d+/, ""))[0] ?? 0;
      const size = whole + (part ? Number(part[1]) / Number(part[2]) : 0);
      const per = 10 ** unit.tens;
      expect(value(lesson.answer)).toBeCloseTo(unit.big === from ? size * per : size / per, 6);
    }
  });

  it("order-of-operations: the same signs and brackets, and the right answer", () => {
    for (const { own, lesson } of lessons("order-of-operations", 20)) {
      const form = (t: string) => plain(t).replace(/\d+(?: \d{3})*/g, "#");
      expect(form(lesson.prompt)).toBe(form(own.prompt));
      const sum = plain(lesson.prompt)
        .split(" =")[0]
        .replace(/(\d) (?=\d{3})/g, "$1");
      const m = /^(\()?(\d+) ([+×]) (\()?(\d+)(\))? ([+×−]) (\d+)\)?$/.exec(sum)!;
      const [a, b, c] = [m[2], m[5], m[8]].map(Number);
      const right = m[1] ? (a + b) * c : m[4] ? a * (b + c) : m[3] === "+" ? a + b * c : a * b - c;
      expect(value(lesson.answer), sum).toBe(right);
    }
  });

  it("tally: the total and each row are what the marks say", () => {
    for (const { lesson, lang } of lessons("tally", 12)) {
      const sums = [...plain(all(lesson)).matchAll(/(\d+(?: \+ \d+)+) = (\d+)/g)];
      for (const [, sum, total] of sums) expect(nums(sum).reduce((x, y) => x + y)).toBe(+total);
      if (plain(lesson.prompt).endsWith(messagesFor(lang).mq.graphTotal))
        expect(sums.some((x) => x[2] === lesson.answer)).toBe(true);
    }
  });

  it("time-24h: 12 hours are added only after noon, and no sentence ends with two full stops", () => {
    for (const { lesson } of lessons("time-24h", 20)) {
      const [, h, min, half] = /(\d{1,2}):(\d\d)(?: ([ap]\.m|[vn]m)\.)?/.exec(
        plain(lesson.prompt),
      )!;
      const answer = /(\d{1,2}):(\d\d)(?: ([ap]\.m|[vn]m)\.)?/.exec(plain(lesson.answer))!;
      expect(answer[2]).toBe(min);
      const day = (hour: string, part?: string) =>
        part ? (+hour % 12) + (/^[pn]/.test(part) ? 12 : 0) : +hour;
      expect(day(answer[1], answer[3])).toBe(day(h, half));
      expect(all(lesson)).not.toMatch(/\.\./);
    }
  });

  it("angle-type: every name is said, so that none of them points at the answer", () => {
    for (const { lesson, own } of lessons("angle-type", 12)) {
      const names = plain(said(lesson.another)).toLowerCase();
      expect(names).toContain(plain(String(own.answer)).toLowerCase().split(" ")[0]);
      expect(names).toContain(plain(lesson.answer).toLowerCase().split(" ")[0]);
    }
  });

  it("angle-type: an angle past the corner gets an example that goes past it too", () => {
    const small = ["acute", "right"];
    const seen = new Set<string>();
    for (const { lesson, own, lang } of lessons("angle-type", 20)) {
      const names = messagesFor(lang).mq.angleName;
      const kind = (name: string) => Object.keys(names).find((k) => names[k] === name)!;
      const [mine, shown] = [kind(String(own.answer)), kind(lesson.answer)];
      expect(shown).not.toBe(mine);
      seen.add(shown);
      const line = lesson.steps.filter((s) =>
        /straight line|reguit lyn/.test(s.choose?.question ?? ""),
      );
      expect(line.length, shown).toBe(small.includes(shown) ? 0 : 1);
      if (!small.includes(mine)) expect(small).not.toContain(shown);
      expect(plain(lesson.steps.at(-1)!.say)).toMatch(/past a straight line|verby 'n reguit lyn/);
    }
    expect(seen).toEqual(new Set(["acute", "right", "obtuse", "straight", "reflex", "revolution"]));
  });

  it("time-24h: for 12:00 itself the last line says noon or midnight, not before or after noon", () => {
    const last = {
      en: { noon: /Your time is noon itself/, midnight: /Your time is midnight itself/ },
      af: { noon: /Jou tyd is presies die middaguur/, midnight: /Jou tyd is presies middernag/ },
    };
    const asked = new Map<string, number>();
    const given: Record<string, "noon" | "midnight"> = {
      "12:00 p.m.": "noon",
      "12:00 nm.": "noon",
      "12:00": "noon",
      "12:00 a.m.": "midnight",
      "12:00 vm.": "midnight",
      "00:00": "midnight",
    };
    for (const { own, lesson, lang } of lessons("time-24h", 150)) {
      const [time] = /\d\d?:\d\d(?: (?:[ap]\.m|[vn]m)\.)?/.exec(plain(own.prompt))!;
      const is = given[time];
      for (const way of both(lesson)) {
        const line = plain(way.at(-1)!.say);
        const itself = Object.values(last[lang]).some((x) => x.test(line));
        expect(itself, `${time}: ${line}`).toBe(!!is);
        if (is) expect(line).toMatch(last[lang][is]);
        if (is) expect(line).not.toMatch(/\d|before or after|voor of ná|first or|eerste of/);
      }
      if (is) asked.set(`${lang} ${time}`, (asked.get(`${lang} ${time}`) ?? 0) + 1);
    }
    // Every way of asking it has a lesson, in both languages.
    expect([...asked.keys()].sort()).toEqual([
      "af 00:00",
      "af 12:00",
      "af 12:00 nm.",
      "af 12:00 vm.",
      "en 00:00",
      "en 12:00",
      "en 12:00 a.m.",
      "en 12:00 p.m.",
    ]);
  }, 120_000);

  it("time-24h: with 12 or 00 in it the child first decides: before or after noon?", () => {
    let twelve = 0;
    for (const { own, lesson, lang } of lessons("time-24h", 30)) {
      expect(all(lesson)).not.toMatch(/After noon we go on: 13|Ná die middaguur gaan ons aan: 13/);
      const [, h] = /(\d\d):\d\d/.exec(
        `${plain(lesson.prompt)} ${plain(lesson.answer)}`.replace(/\d+:\d+ [apvn]\.?m\./, ""),
      )!;
      if (h !== "12" && h !== "00") continue;
      twelve++;
      const asked = lesson.steps.flatMap((s) => (s.choose ? [s.choose] : []));
      expect(asked).toHaveLength(1);
      expect(asked[0].right).toBe(h === "12" ? 1 : 0);
      // "12:00 p.m. = □": there 12:00 is the answer, so the same thing is said without it.
      if (h === "12" && plain(String(own.answer)) === "12:00")
        expect(said(lesson.steps)).toMatch(/middle of the day|helfte van die dag/);
      else if (h === "12")
        expect(said(lesson.steps)).toMatch(lang === "af" ? /12:01 tot 12:59/ : /12:01 to 12:59/);
    }
    expect(twelve).toBeGreaterThan(5);
  });

  it("compare-numbers: bigger or smaller, as the child is asked; the answer is right", () => {
    for (const { own, lesson } of lessons("compare-numbers", 20)) {
      const smaller = (x: string) => /smaller|smallest|kleiner|kleinste/i.test(x);
      expect(smaller(lesson.prompt)).toBe(smaller(own.prompt));
      const two = [...new Set(both(lesson).flatMap((way) => nums(said(way))))];
      expect(two).toContain(value(lesson.answer));
      const last = nums(said(lesson.steps.slice(-2, -1)));
      expect(value(lesson.answer), said(lesson.steps)).toBe(
        smaller(own.prompt) ? Math.min(...last) : Math.max(...last),
      );
    }
  });

  it("both ways of these kinds leave a real question to the child", () => {
    const often: [string, number][] = [
      ["add", 0.8],
      ["subtract", 0.8],
      ["multiply", 0.7],
      ["divide", 0.7],
      ["divide-remainder", 0.95],
      ["odd-even", 1],
      ["tally", 0.9],
      ["angle-type", 1],
      ["compare-collections", 1],
    ];
    for (const [kind, least] of often) {
      let n = 0;
      const chosen = [0, 0];
      for (const { own, row, lesson } of lessons(kind, 6)) {
        n++;
        const hands = handsOn(lesson.steps, row.grade, true, String(own.answer), lesson.another);
        both(lesson).forEach((way, k) => {
          const acts = actsFor(way, row.grade, { ask: asksIn(hands, k === 1), yours: true });
          if (acts.some((a) => a?.kind === "pick")) chosen[k]++;
        });
      }
      for (const c of chosen) expect(c / n, kind).toBeGreaterThanOrEqual(least);
    }
  });

  it("5 000 − 1 467 gets an example with the same zeros, and it is worked out right", () => {
    let zeros = 0;
    for (const { own, lesson } of lessons("subtract", 60)) {
      const [a] = nums(own.prompt);
      const [x, y] = nums(lesson.prompt);
      expect(value(lesson.answer), lesson.prompt).toBe(x - y);
      if (!/00/.test(String(a)) || !/^[1-9]0+$/.test(String(a)) || !lesson.steps[0].draw) continue;
      if (lesson.steps[0].draw.kind !== "drawn" || nums(own.prompt)[1] % 100 === 0) continue;
      zeros++;
      expect(String(x), own.prompt).toMatch(/^[1-9]0+$/);
    }
    expect(zeros).toBeGreaterThan(3);
    // The hardest one: every place is empty until the thousand is opened.
    for (const lang of ["en", "af"] as const)
      for (let seed = 1; seed <= 30; seed++) {
        const lesson = howToLesson("subtract", {
          own: { prompt: "5 000 − 1 467 = □", answer: "3533", says: [], visual: undefined },
          params: { max: 10000 },
          grade: 5,
          rng: seededRng(seed),
          m: messagesFor(lang),
          h: howToMessagesFor(lang),
        })!;
        const [x, y] = nums(lesson.prompt);
        expect(plain(lesson.prompt)).toMatch(/^[1-9] 000 − /);
        expect(value(lesson.answer)).toBe(x - y);
        expect(lesson.steps.length).toBeLessThanOrEqual(7);
      }
  });

  it("a number that rounds to a longer one gets a longer example; a quarter is halved", () => {
    let longer = 0;
    for (const { own, lesson } of lessons("round-off", 60)) {
      const [n, unit] = nums(own.prompt);
      const longerAnswer = String(value(String(own.answer))).length > String(n).length;
      if (n >= 1000 || n < unit || !longerAnswer) continue;
      longer++;
      expect(String(nums(lesson.prompt)[0]).length).toBe(String(n).length + 1);
    }
    expect(longer).toBeGreaterThan(0);
    for (const { own, lesson } of lessons("convert-units", 30)) {
      if (!/\b1\/4 /.test(plain(own.prompt))) continue;
      expect(plain(lesson.prompt)).toMatch(/1\/[28] /);
      expect(said(lesson.another)).toMatch(/A quarter is half of that|Kwart is weer die helfte/);
    }
  });

  /** A second way asks something, and which choice is right is worked out here once more. */
  const choices = (steps: Made["lesson"]["steps"]) =>
    steps.flatMap((x) => ("choose" in x && x.choose ? [x.choose as Choice] : []));
  type Choice = { question: string; options: { text: string; tip?: string }[]; right: number };

  it("count-on: the tip about columns is true, and every second way asks something", () => {
    let columns = 0;
    let first = 0;
    for (const { lesson, lang, row: from } of lessons("count-on", 20)) {
      const row = nums(lesson.prompt.split("\n")[1]);
      const by = row[1] - row[0];
      const four = [...row, value(lesson.answer)];
      const asks = choices(lesson.another);
      expect(asks.length, lesson.prompt).toBeGreaterThan(0);
      const places = placeNames({
        h: howToMessagesFor(lang),
        m: messagesFor(lang),
        grade: from.grade,
      } as never);
      for (const { question, options, right } of asks) {
        const good = options[right].text;
        if (/column|kolom/.test(question)) {
          columns++;
          options.forEach((o, i) => {
            const p = places.findIndex((x) => o.text === x);
            expect(p, o.text).toBeGreaterThanOrEqual(0);
            const digit = (n: number) => Math.floor(n / 10 ** p) % 10;
            const always = four.slice(1).every((n, k) => digit(n) !== digit(four[k]));
            expect(always, `${four}: ${o.text}`).toBe(i === right);
            if (i !== right) expect(o.tip).toMatch(/not change with every|verander nie met elke/);
          });
        } else if (/tower|toring/.test(question)) {
          expect(/more|meer/.test(good)).toBe(by > 0);
        } else {
          first++;
          const [size, start] = nums(question);
          expect(start).toBe(row[2]);
          const unit = Math.abs(value(good) - start);
          expect(Math.sign(value(good) - start)).toBe(Math.sign(by));
          expect(unit).toBe(size);
          // Whole small steps, more than one, make the jump.
          expect(Math.abs(by) % unit).toBe(0);
          expect(Math.abs(by) / unit).toBeGreaterThan(1);
          expect(options.filter((o) => value(o.text) === value(good))).toHaveLength(1);
        }
      }
    }
    expect(columns).toBeGreaterThan(50);
    expect(first).toBeGreaterThan(50);
  });

  it("convert-units with a fraction: both ways ask how much a part is, and only one is right", () => {
    let halves = 0;
    let seen = 0;
    for (const { own, lesson } of lessons("convert-units", 30)) {
      const [, part, big, small] = /(\d+\/\d+) (\S+) = □ (\S+)$/.exec(plain(lesson.prompt)) ?? [];
      if (!part) continue;
      seen++;
      const d = Number(part.split("/")[1]);
      const per = 10 ** Object.values(UNITS).find((u) => u.big === big && u.small === small)!.tens;
      const [first, second] = [choices(lesson.steps), choices(lesson.another)];
      expect([first.length, second.length], plain(lesson.prompt)).toEqual([1, 1]);
      for (const { question, options, right } of [...first, ...second]) {
        expect(options.length).toBeGreaterThan(1);
        const amount = (t: string) => value(t.replace(/\D+$/, ""));
        const good = amount(options[right].text);
        // So many of them are the whole unit again.
        expect(good * d, plain(question)).toBe(per);
        options.forEach((o, i) => {
          if (i !== right) expect(amount(o.text) * d, plain(question)).not.toBe(per);
          // "Check: 200 + 200 = 400, not 500."
          const check = /(\d[\d ]*) ([+×]) (\d[\d ]*) = (\d[\d ]*), (?:not|nie) (\d[\d ]*)/.exec(
            plain(o.tip ?? ""),
          );
          if (!check) return;
          const [a, b, c, not] = [check[1], check[3], check[4], check[5]].map((x) =>
            value(x.trim()),
          );
          expect(check[2] === "+" ? a + b : a * b).toBe(c);
          expect(c).not.toBe(not);
        });
        if (/half|helfte/.test(question)) {
          halves++;
          expect(nums(question)[0]).toBe(good * 2);
        }
        expect(options.map((o) => amount(o.text))).not.toContain(value(String(own.answer)));
      }
    }
    expect(seen).toBeGreaterThan(300);
    expect(halves).toBeGreaterThan(100);
  });
});
