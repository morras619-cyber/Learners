import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { TEXT_KINDS } from "./kinds-texts";

const ask = (
  language: "en" | "af",
  format: Ask["format"],
  prompt: string,
  right: string[],
  q: Partial<Ask> = {},
): Ask => ({
  subject: language === "af" ? "AFRFAL" : "ENGFAL",
  grade: 6,
  language,
  format,
  passage: "Buy it today! A lion sells you new shoes.",
  prompt,
  options: [...right, "iets anders", "nog iets"],
  right,
  hint: "",
  ...q,
});

describe("kinds of text, adverts, stereotypes and real life", () => {
  it.each<[string, Ask]>([
    ["text-kind", ask("en", "choose_all", "Choose ALL the features of this recipe.", ["steps"])],
    ["text-kind", ask("af", "choose_one", "Watter soort teks is dit?", ["'n dagboek"])],
    ["text-kind", ask("en", "match", "Match each kind of text to what it is.", [])],
    ["persuade", ask("en", "choose_one", "How does this line try to persuade?", ["by fear"])],
    ["persuade", ask("af", "best_explanation", "Hoekom staan 'Nou!' in die advertensie?", ["x"])],
    ["stereotype", ask("af", "choose_one", "Watter sin is 'n stereotipe?", ["Seuns huil nie."])],
    ["real-or-not", ask("en", "choose_all", "Which things could NOT happen in real life?", ["x"])],
    ["real-or-not", ask("af", "true_false", "Dat die leeu praat, is onrealisties.", ["true"])],
  ])("%s: %#", (kind, q) => {
    expect(wordKind(q)).toBe(kind);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });

  it.each<[string, Ask]>([
    [
      "what an advert proves",
      ask("en", "true_false", "The advert proves that it works.", ["false"]),
    ],
    ["who an advert is for", ask("en", "choose_one", "Who is the advert mainly aimed at?", ["x"])],
    ["a feature of a poem", ask("af", "choose_one", "Watter poëtiese kenmerk is dit?", ["rym"])],
    [
      "two texts side by side",
      ask("en", "choose_all", "Which features do both texts have?", ["x"]),
    ],
    [
      "the young grades",
      ask("en", "choose_one", "What kind of text is this?", ["x"], { grade: 3 }),
    ],
  ])("gives no lesson of these for %s", (_, q) => {
    expect(TEXT_KINDS).not.toContain(wordKind(q));
  });

  it("tells apart the questions that need another example", () => {
    const first = (q: Ask) => lessonsFor(q).map((l) => l.prompt);
    const diary = first(ask("en", "choose_one", "What kind of text is this?", ["a diary"]));
    const slip = first(ask("en", "choose_one", "What kind of text is this?", ["a menu"]));
    expect(diary).toHaveLength(1);
    expect(slip).toHaveLength(1);
    expect(diary).not.toEqual(slip);
    const words = first(ask("af", "choose_all", "Kies AL die oorredende woorde.", ["x"]));
    const how = first(ask("af", "choose_one", "Hoe probeer hierdie vraag jou oortuig?", ["x"]));
    expect(words).toHaveLength(1);
    expect(words).not.toEqual(how);
  });

  it("is given next to real questions, and always with a lesson", () => {
    const seen = askedQuestions(process.cwd()).filter((q) =>
      (TEXT_KINDS as readonly string[]).includes(wordKind(q) ?? ""),
    );
    expect(seen.length).toBeGreaterThan(40);
    for (const q of seen) expect(lessonsFor(q).length, q.id).toBeGreaterThan(0);
  });
});
