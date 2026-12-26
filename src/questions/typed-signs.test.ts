import { describe, expect, it } from "vitest";
import { refusalLine } from "@/i18n/typed-answer";
import { readWrittenFile, writtenFiles } from "./import-written";
import { contactIn, inWords, refusal } from "./typed-signs";
import { MAX_TYPED, markWritten, readTyped, writtenKey, type WrittenFormat } from "./written";

const send = (text: string, language: "en" | "af" = "en") =>
  readTyped(inWords(text, language, "written"), "written");
/** Refused, in the order in which typed-answer.ts looks. */
const refused = (text: string) => contactIn(text) !== null || !send(text).ok;
const all = writtenFiles().flatMap((p) => {
  const { file } = readWrittenFile(p);
  const languages = file.language ? [file.language] : (["en", "af"] as const);
  return file.questions
    .filter((q) => q.format !== "on_paper")
    .flatMap((q) => languages.map((l) => ({ q, l })));
});

describe("signs and numbers the memos use can be typed", () => {
  it.each([
    ["2%", "en", "2 per cent"],
    ["2 %", "af", "2 persent"],
    ["sunny, 31 °C", "en", "sunny, 31 degrees"],
    ["31ºC", "af", "31 grade"],
    ["(23,5°)", "en", "(23,5 degrees)"],
    ["-2 °C", "en", "-2 degrees"],
    ["1914-1918", "en", "1914 to 1918"],
    ["1914 – 1918", "af", "1914 tot 1918"],
    ["R15 000", "en", "R15.000"],
    ["R15000", "en", "R15.000"],
    ["R15 000,50", "en", "R15.000,50"],
    ["60 000 people", "en", "60.000 people"],
    ["10 000 - 20 000", "en", "10.000 to 20.000"],
    ["5 000 - 10 000 people", "en", "5.000 to 10.000 people"],
    ["1 000 000", "en", "1.000.000"],
    ["R1 000 000", "en", "R1.000.000"],
    ["60 000 000 people", "en", "60.000.000 people"],
    ["150 000 000 km", "en", "150.000.000 km"],
    ["365,25 days", "en", "365,25 days"],
    ["3 000", "en", "3 000"],
    ["Net worth = assets - debt", "en", "Net worth is assets - debt"],
    ["sun + water", "af", "sun en water"],
    ["#GatvolInNoordwyk", "af", "GatvolInNoordwyk"],
  ] as const)("%s (%s)", (typed, language, words) => {
    expect(inWords(typed, language, "written")).toBe(words);
    expect(send(typed, language)).toEqual({ ok: true, text: words });
  });

  it("every model answer, memo point and accepted answer of the 716 questions can be sent", () => {
    const no = all.flatMap(({ q, l }) => [
      ...[q[l].model, ...q[l].points].filter(
        (t) => contactIn(t.slice(0, 250)) || !send(t.slice(0, 250), l).ok,
      ),
      // An accepted answer in the box of its own question.
      ...(q[l].accept ?? []).filter(
        (t) => contactIn(t) || !readTyped(inWords(t, l, q.format), q.format).ok,
      ),
    ]);
    expect(no).toEqual([]);
  });

  it("changes no mark: every accepted answer is still right, and ordinary answers stay as typed", () => {
    let seen = 0;
    for (const { q, l } of all) {
      const key = writtenKey(q, l);
      for (const a of q[l].accept ?? []) {
        seen++;
        expect(markWritten(key, inWords(a, l, q.format)), `${q.id}: ${a}`).toEqual(
          markWritten(key, a),
        );
        expect(markWritten(key, a).status).toBe("right");
      }
    }
    expect(seen).toBeGreaterThan(1000);
    for (const a of [
      "I don't know",
      "Ma sê: “Ek is moeg.”",
      "27 April 1994",
      "17:00",
      "24 h",
      "1/2",
    ])
      expect(inWords(a, "en", "type_short")).toBe(a);
  });

  it("Enter in a short answer is a space", () => {
    expect(inWords("the drummer's\nsticks", "en", "type_short")).toBe("the drummer's sticks");
  });
});

describe("a sign never earns the mark for the word a question asks for (review C1)", () => {
  it.each([
    ["ENGFAL-G6-T3-04-01-W2", "en", "Neo = not late."],
    ["ENGFAL-G6-T2-04-02-W1", "en", "Sello = fixing the radio"],
    ["AFRFAL-G7-T4-04-04-W1", "af", "Ruan = nie bang nie"],
    ["ENGHL-G7-T2-04-04-W2", "en", "Kabelo, who practised on buckets, = a drummer."],
  ] as const)("%s", (id, l, typed) => {
    const { q } = all.find((x) => x.q.id === id && x.l === l)!;
    const key = writtenKey(q, l);
    // Control: with the word itself the same answer is right.
    expect(markWritten(key, typed.replace("=", "is")).status).toBe("right");
    for (const short of [false, true])
      expect(markWritten(key, inWords(typed, l, q.format, short))).toEqual({
        status: "refused",
        reason: "not_allowed",
      });
    expect(refusal("not_allowed", typed, l, q.format)).toEqual({ kind: "sign", sign: "=" });
  });

  it("no accepted answer with = or + for its small word is ever right", () => {
    let seen = 0;
    for (const { q, l } of all)
      for (const a of q.format === "written" ? [] : (q[l].accept ?? []))
        for (const [word, sign] of [
          [/ is /, " = "],
          [/ (and|en) /, " + "],
          [/ plus /, " + "],
        ] as const) {
          if (!word.test(a)) continue;
          seen++;
          const mark = markWritten(writtenKey(q, l), inWords(a.replace(word, sign), l, q.format));
          expect(mark.status, `${q.id}: ${a}`).toBe("refused");
        }
    expect(seen).toBeGreaterThan(20);
  });
});

describe("what fits the box is not too long (review C2)", () => {
  it.each([
    ["type_word", "about 31 °C and 80% humidity"],
    [
      "type_short",
      "Winter: 12°, 14°, 11°. Summer: 28°, 31°, 30°. So summer is about 17° hotter and it has 60% more rain than winter does",
    ],
    ["written", "40% maize, 30% wheat; 12° at night… ".repeat(8)],
    ["written", "1914-1918, R15000 = 50% + ".repeat(11)],
    ["type_word", "%°…=+#".replace(/[=+#]/g, "") + "5% ".repeat(8)],
  ] as [WrittenFormat, string][])("%s: %s", (format, raw) => {
    const typed = raw.trim();
    expect(typed.length).toBeLessThanOrEqual(MAX_TYPED[format]);
    for (const l of ["en", "af"] as const) {
      const short = inWords(typed, l, format, true);
      expect([...short].length).toBeLessThanOrEqual([...typed].length);
      const read = readTyped(short, format);
      expect(read.ok || read.reason !== "too_long").toBe(true);
    }
  });
  it("the short form can be sent, and is never the accepted answer by accident", () => {
    expect(
      readTyped(inWords("about 31 °C and 80% humidity", "en", "type_word", true), "type_word"),
    ).toEqual({ ok: true, text: "about 31d and 80p humidity" });
    let seen = 0;
    for (const { q, l } of all)
      for (const a of q.format === "written" ? [] : (q[l].accept ?? [])) {
        const signs = a
          .replace(/ (per cent|persent)/, "%")
          .replace(/ (degrees|grade)\b/, "°")
          .replace(/(\d) (to|tot) (\d)/, "$1-$3");
        const short = inWords(signs, l, q.format, true);
        if (signs === a || short === signs) continue;
        seen++;
        expect(markWritten(writtenKey(q, l), short).status, `${q.id}: ${short}`).not.toBe("right");
      }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("contact details stay out (review C3)", () => {
  /** Everything but letters and digits that the box takes, alone, doubled, spaced and in pairs. */
  const SIGNS = [..." .,;:!?'\"‘’“”()-/%°+=#\n–—…℃º％"];
  const SEPARATORS = [
    "",
    ...SIGNS.flatMap((c) => [c, ` ${c}`, `${c} `, ` ${c} `, c + c, `${c} ${c}`]),
    ...SIGNS.flatMap((a) => SIGNS.map((b) => a + b)),
    "°C",
    " °C ",
    " R",
    "+R",
    " = R ",
  ];
  /** The digits in groups of these lengths; the last group takes the rest. */
  const split = (digits: string, groups: number[], by: string) => {
    const parts: string[] = [];
    for (const n of groups) {
      parts.push(digits.slice(0, n));
      digits = digits.slice(n);
    }
    return [...parts, digits].filter(Boolean).join(by);
  };
  const GROUPS = [
    [],
    [3, 3],
    [4, 3],
    [3, 7],
    [2, 2, 2, 2],
    [3, 2, 2],
    [4, 2, 2],
    [5],
    [6],
    [3, 4],
    [2],
  ];
  it("allows only these signs, so the list above is complete", () => {
    for (let c = 33; c < 0x2200; c++) {
      const sign = String.fromCharCode(c);
      if (/[\p{L}\p{M}\p{N}\s\p{C}]/u.test(sign) || SIGNS.includes(sign.normalize("NFC"))) continue;
      expect(send(`a${sign}b`).ok && !/[\u2010-\u2015\u2212]/.test(sign), sign).toBe(false);
    }
  });
  it("a telephone number between any signs, in any groups", () => {
    const through: string[] = [];
    let seen = 0;
    for (const by of SEPARATORS)
      for (const groups of GROUPS)
        for (const t of [
          split("0825551234", groups, by),
          `my number ${split("0115551234", groups, by)} ok`,
          `+27${by}${split("825551234", [2, 3], by)}`,
          `+27 (0)${split("825551234", [2, 3], by)}`,
          `0027${by}${split("825551234", [2, 2, 2], by)}`,
          `27${by}${split("825551234", [2, 3], by)}`,
        ]) {
          seen++;
          if (!refused(t)) through.push(JSON.stringify(t));
        }
    expect(seen).toBeGreaterThan(40_000);
    expect(through).toEqual([]);
  });
  it("each digit apart", () => {
    const through = SEPARATORS.map((by) => [..."0825551234"].join(by)).filter((t) => !refused(t));
    expect(through).toEqual([]);
  });

  it.each([
    "082 555 1234",
    "0825551234",
    "082,555,1234",
    "+27 82 555 1234",
    "0825+551+234",
    "08+25+55+12+34",
    "082+55+51+234",
    "0825%551%234",
    "0825=551=234",
    "0027+82+555+1234",
    "+27 (0)82,555,1234",
    "R082 555 1234",
    "someone%40example.com",
    "someone+chat at gmail.com",
    "someone=example.com",
    "150 514, 5123 081",
    "150 514, 512 308, 1",
    "2015+05+14+5123+081",
  ])("private: %s", (t) => {
    expect(contactIn(t)).toBe("contact");
  });
  it.each([
    "82 555, 1234",
    "82 555 (1234)",
    "825 551, 234",
    "82 555 = 1234",
    "R82555 R1234",
    "82+55+51+234",
    "12345",
    "825 551 234",
    "0825 551 234",
    "5551234",
    "555 1234",
    "82 555 1234",
    "2015 05 14 5123 081",
    "140523",
    "27/04/1994",
    "1918-1914",
    "1914-1918-1939",
    "082 55512",
    "someone@example.com",
    "R1234567890",
    "50%50",
  ])("refused: %s", (t) => {
    expect(refused(t)).toBe(true);
  });

  it.each([
    "20 000, 30 000",
    "24 000 + 35 000",
    "24 000 + 35 000 = 59 000",
    "1652, 1795, 1806",
    "Marked 0, 5, 10, 15 … km",
    "0, 5, 10, 15, 20, 25, 30",
    "27, 30, 45, 60, 100",
    "10, 100, 1000",
    "100 + 200 + 300 = 600",
    "125, 250, 375, 500",
    "08:00 - 13:00",
    "08:00, 09:00, 10:00",
    "R12,05; R13,10; R14,20",
    "27°, 28°, 31°, 30°, 29°, 26°",
    "26° 12' S, 28° 02' E",
    "10 000 = 10 000",
    "5 000, 10 000, 15 000",
    "12 500 - 8 000",
    "1 000 g = 1 kg",
    "50% of 200 is 100",
    "in 2010, 45 000 people",
  ])("a sum or a list can still be sent: %s", (t) => {
    expect(contactIn(t)).toBeNull();
    expect(send(t).ok).toBe(true);
  });
});

describe("a refusal says what to do, in one short line", () => {
  const line = (typed: string, language = "en", format: WrittenFormat = "written") => {
    const read = readTyped(inWords(typed, "en", format), format);
    const reason = contactIn(typed) ? "long_number" : read.ok ? null : read.reason;
    return reason && refusalLine(refusal(reason, typed, "en", format), language);
  };
  const PRIVATE = [/private/, /privaat/] as const;
  const DATE = [/27 April 1994/, /27 April 1994/] as const;
  const NUMBER = [/15 000/, /15 000/] as const;
  const BETWEEN = [/word between numbers/, /woord tussen getalle/] as const;
  it.each([
    ["a@b.co.za", ...PRIVATE],
    ["082 555 1234", ...PRIVATE],
    ["123456789", ...PRIVATE],
    ["27/04/1994", ...DATE],
    ["1994-04-27", ...DATE],
    ["12345", ...NUMBER],
    ["1000000", ...NUMBER],
    // Never "with a space" to a child who did that (review C4).
    ["10 000/20 000", ...BETWEEN],
    ["20 000,30 000", ...BETWEEN],
    ["2 4 6 8 10", ...BETWEEN],
    ["1/4 1/2 3/4", ...BETWEEN],
    ["1994/1999", ...BETWEEN],
    ["1990-94", ...BETWEEN],
    ["2019/20", ...BETWEEN],
    ["in 2010 45 000 people", ...BETWEEN],
    ["1-2-3-4-5", ...BETWEEN],
    ["12 500 + 1994", ...BETWEEN],
    ["yes 😀", /😀/u, /😀/u],
    ["a * b", /can't take \*/, /nie \* vat/],
  ] as const)("%s", (typed, en, af) => {
    expect(line(typed)).toMatch(en);
    expect(line(typed, "af")).toMatch(af);
    for (const l of [line(typed)!, line(typed, "af")!]) {
      expect(l.length).toBeLessThan(75);
      expect(l).not.toMatch(/wrong|verkeerd|\byet\b/i);
    }
  });
  it("in a short answer, = and + need a word", () => {
    expect(line("2 = 2", "en", "type_short")).toMatch(/can't take =\. Use a word/);
    expect(line("sun + water", "en", "type_word")).toMatch(/can't take \+\. Use a word/);
  });
  it("what the lines advise can be sent", () => {
    for (const t of ["15 000", "10 000 and 20 000", "27 April 1994"])
      expect(refused(t)).toBe(false);
  });
  it("keeps the usual line for an empty or too long answer", () => {
    const usual = (r: string) => refusalLine(refusal(r, "x", "en", "written"), "en");
    expect([usual("empty"), usual("too_long")]).toEqual([null, null]);
  });
});
