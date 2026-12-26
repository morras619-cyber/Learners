import { describe, expect, it } from "vitest";
import { refusalLine } from "@/i18n/typed-answer";
import { readWrittenFile, writtenFiles } from "./import-written";
import { inWords, isTelephone, refusal } from "./typed-signs";
import { markWritten, readTyped, writtenKey } from "./written";

const send = (text: string, language: "en" | "af" = "en") =>
  readTyped(inWords(text, language, false), "written");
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
    ["365,25 days", "en", "365,25 days"],
    ["3 000", "en", "3 000"],
    ["Net worth = assets - debt", "en", "Net worth is assets - debt"],
    ["sun + water", "af", "sun en water"],
    ["#GatvolInNoordwyk", "af", "GatvolInNoordwyk"],
  ] as const)("%s (%s)", (typed, language, words) => {
    expect(inWords(typed, language, false)).toBe(words);
    expect(send(typed, language)).toEqual({ ok: true, text: words });
  });

  it("every model answer, memo point and accepted answer of the 716 questions can be sent", () => {
    const refused = all.flatMap(({ q, l }) =>
      [q[l].model, ...q[l].points, ...(q[l].accept ?? [])]
        .filter((t) => !send(t.slice(0, 250), l).ok)
        .map((t) => `${q.id} ${l}: ${t}`),
    );
    expect(refused).toEqual([]);
  });

  it("changes no mark: every accepted answer is still right, and ordinary answers stay as typed", () => {
    let seen = 0;
    for (const { q, l } of all) {
      const key = writtenKey(q, l);
      for (const a of q[l].accept ?? []) {
        seen++;
        expect(markWritten(key, inWords(a, l, true)), `${q.id}: ${a}`).toEqual(markWritten(key, a));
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
      expect(inWords(a, "en", true)).toBe(a);
  });

  it("Enter in a short answer is a space", () => {
    expect(inWords("the drummer's\nsticks", "en", true)).toBe("the drummer's sticks");
  });
});

describe("contact details stay out", () => {
  it.each([
    "082 555 1234",
    "0825551234",
    "082,555,1234",
    "082%555%1234",
    "082=555=1234",
    "082 - 555 - 1234",
    "(082) 555-1234",
    "+27 82 555 1234",
    "+27825551234",
    "27 82 555 1234",
    "my number is 082 555 1234 ok",
  ])("telephone: %s", (t) => {
    expect(isTelephone(t)).toBe(true);
  });

  it.each([
    "12345",
    "825 551 234",
    "0825 551 234",
    "5551234",
    "555 1234",
    "82 555 1234",
    "2015 05 14 5123 081",
    "150514 5123 081",
    "140523",
    "27/04/1994",
    "1918-1914",
    "1914-1918-1939",
    "082 55512",
    "someone@example.com",
    "R1234567890",
  ])("refused: %s", (t) => {
    expect(isTelephone(t) || !send(t).ok).toBe(true);
  });

  it("the unfinished list of a memo is no telephone number", () => {
    expect(isTelephone("Marked 0, 5, 10, 15 … km")).toBe(false);
  });
});

describe("a refusal says what to do, in one short line", () => {
  const line = (typed: string, reason: string, language = "en") =>
    refusalLine(refusal(reason, typed), language);
  it.each([
    ["a@b.co.za", "not_allowed", /private/, /privaat/],
    ["082 555 1234", "long_number", /private/, /privaat/],
    ["27/04/1994", "long_number", /27 April 1994/, /27 April 1994/],
    ["123456789", "long_number", /15 000/, /15 000/],
    ["yes 😀", "not_allowed", /😀/u, /😀/u],
    ["a * b", "not_allowed", /can't take \*/, /nie \* vat/],
  ])("%s", (typed, reason, en, af) => {
    expect(line(typed, reason)).toMatch(en);
    expect(line(typed, reason, "af")).toMatch(af);
    for (const l of [line(typed, reason)!, line(typed, reason, "af")!]) {
      expect(l.length).toBeLessThan(75);
      expect(l).not.toMatch(/wrong|verkeerd/i);
    }
  });
  it("keeps the usual line for an empty or too long answer", () => {
    expect([line("", "empty"), line("x", "too_long")]).toEqual([null, null]);
  });
});
