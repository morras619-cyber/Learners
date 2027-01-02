import { describe, expect, it } from "vitest";
import { fileLang, langOf, stringsIn } from "./afrikaans-strings";

const read = (code: string, file = "src/x.tsx") =>
  stringsIn(file, code).map((f) => ({ path: f.path, lang: f.lang, text: f.text }));

describe("finding the words in a file", () => {
  it("knows a language from a name and from a file name", () => {
    expect(["parentAf", "WORDS_AF", "af", "AF", "childNameAf"].map(langOf)).toEqual(
      Array(5).fill("af"),
    );
    expect(["half", "leaf", "open", "children", "afterwards"].map(langOf)).toEqual(
      Array(5).fill(null),
    );
    expect([
      fileLang("src/i18n/af.ts"),
      fileLang("a/lessons-af.ts"),
      fileLang("a/leaf.ts"),
    ]).toEqual(["af", "af", null]);
  });

  it("makes one sentence of a template, with its choices", () => {
    const code = 'const AF = { days: (n) => `Oor ${n} ${n === 1 ? "dag" : "dae"}` + " klaar" };';
    expect(read(code)).toEqual([{ path: "AF.days", lang: "af", text: "Oor {n} {dag|dae} klaar" }]);
  });

  it("joins the text of a screen part and still reads what stands inside it", () => {
    expect(read("const P = () => <p>Hallo {name}, <b>kyk hier</b> nou</p>;")).toEqual([
      { path: "P", lang: null, text: "Hallo {name}, {...} nou" },
      { path: "P#2", lang: null, text: "kyk hier" },
    ]);
  });

  it("gives the English and the Afrikaans the same key, and finds the text beside it", () => {
    const [en, af] = stringsIn("src/x.ts", 'const a = { en: { t: "Back" }, af: { t: "Terug" } };');
    expect([en.key, af.key]).toEqual(["a.*.t", "a.*.t"]);
    const pair = stringsIn("m.js", 'const w = t("Back", "Terug");');
    expect(pair[1].beside).toContain(pair[0].key);
    const [yes, no] = stringsIn("m.ts", 'const w = lang === "af" ? "Terug" : "Back";').slice(-2);
    expect([yes.lang, no.lang]).toEqual(["af", "en"]);
  });

  it("does not mix the languages of a pair inside a longer sum", () => {
    expect(
      read('x = "<p>" + t("Well done", "Mooi so") + "</p>";', "m.js").map((f) => f.text),
    ).toEqual(["Well done", "Mooi so"]);
  });

  it("names a question by its id and marks what the marker compares", () => {
    const code = JSON.stringify({
      questions: [{ id: "Q1", af: { prompt: "Watter een?", options: { a: "die hond" } } }],
    });
    const [prompt, option] = stringsIn("data/q.json", code);
    expect(prompt).toMatchObject({ path: "questions[Q1].af.prompt", marked: false });
    expect(option).toMatchObject({ path: "questions[Q1].af.options.a", marked: true });
  });

  it("keeps words the code only searches with apart", () => {
    const found = stringsIn("a.ts", 'if (/hoeveel/.test(p) || new Set(["die"]).has(w)) go();');
    expect(found.map((f) => f.matching)).toEqual([true, true]);
  });
});
