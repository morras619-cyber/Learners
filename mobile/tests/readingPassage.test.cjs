// Reading and comprehension layout (docs/mobile/integration/17-reading-comprehension-redesign.md):
// the stored passage must come back character for character, or the old layout is kept.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parsePassage, joinPassage, readingLayout, chrome } = require("../readingPassage.cjs");
const { answerFor } = require("../livePractice.cjs");

// Exactly as stored (data/questions/afrfal/grade6.json, passage "t1-koerant").
const ERFENISDAG = {
  title: "Erfenisdag: leerders deel hul voedsel en kultuur",
  text:
    "Deur Lindiwe Khumalo\n\nPOLOKWANE - Op Erfenisdag, 24 September, het die leerders van 'n laerskool in Polokwane hul eie kultuur skool toe gebring.\n\n" +
    "Elke klas het 'n tafel met tradisionele voedsel gehad: pap en sous, bobotie, roosterkoek, vetkoek en samoesas. Leerders het tradisionele klere gedra en liedjies in hul huistale gesing.\n\n" +
    '"Ons praat baie tale in ons klas, maar ons lag almal in dieselfde taal," het Graad 6-leerder Tshepo Maake (12) gesê.\n\n' +
    'Die skoolhoof, me. Rossouw, het gesê: "Wanneer ons mekaar se geregte eet en mekaar se liedjies leer, leer ons mekaar ken."\n\n' +
    "Die skool het R3 000 met die verkoop van die geregte ingesamel. Die geld gaan na die skool se biblioteek.\n\n" +
    "[Foto: Glimlaggende leerders in kleurryke tradisionele klere staan om 'n tafel vol geregte.]",
};

test("the Erfenisdag article keeps every word, in order, with its byline and photo description", () => {
  const layout = parsePassage(ERFENISDAG);
  assert.equal(layout.title, ERFENISDAG.title);
  assert.deepEqual(
    layout.paragraphs.map((p) => p.kind),
    ["byline", "text", "text", "text", "text", "text", "picture"],
  );
  assert.equal(layout.paragraphs[0].text, "Deur Lindiwe Khumalo");
  assert.equal(layout.paragraphs[6].label, "Foto");
  assert.equal(
    layout.paragraphs[6].text,
    "Glimlaggende leerders in kleurryke tradisionele klere staan om 'n tafel vol geregte.",
  );
  assert.equal(joinPassage(layout), ERFENISDAG.text);
});

test("every stored passage, English and Afrikaans, round-trips exactly", () => {
  const root = path.join(__dirname, "..", "..", "data", "questions");
  assert.ok(fs.existsSync(root), "the question files are in this checkout");
  let checked = 0;
  for (const subject of fs.readdirSync(root)) {
    const dir = path.join(root, subject);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      const data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      for (const [key, byLanguage] of Object.entries(data.passages || {}))
        for (const [language, passage] of Object.entries(byLanguage)) {
          const layout = parsePassage(passage);
          const where = `${subject}/${file} ${key} ${language}`;
          // Not eligible is allowed (the old layout is kept); changed text never is.
          if (layout) {
            assert.equal(joinPassage(layout), passage.text, where);
            assert.equal(layout.title, passage.title || "", where);
            for (const p of layout.paragraphs) assert.ok(passage.text.includes(p.text), where);
          }
          checked++;
        }
    }
  }
  assert.ok(checked > 100, `checked ${checked} passages`);
});

test("only exact picture lines and short bylines are styled; everything else stays a paragraph", () => {
  const graph = "[Bar graph: Items of litter collected]\nPlastic bottles: 60\nCans: 20";
  const form = "[ ] Ek stem in tot die reëls van die biblioteek.*";
  const layout = parsePassage({
    title: "T",
    text: "By the river we sat and talked about the day.\n\n" + graph + "\n\n" + form,
  });
  assert.deepEqual(
    layout.paragraphs.map((p) => p.kind),
    ["text", "text", "text"],
  );
  assert.equal(layout.paragraphs[1].text, graph);
  assert.equal(
    parsePassage({ title: "", text: "By Thabo Molefe\n\nHello." }).paragraphs[0].kind,
    "byline",
  );
  // A byline is only ever the first paragraph.
  assert.equal(
    parsePassage({ title: "", text: "Hi.\n\nBy Thabo Molefe" }).paragraphs[1].kind,
    "text",
  );
  // Poems keep their line breaks inside a paragraph.
  const poem = "Die son kom op,\ndie voëls sing.\n\nDie dag begin.";
  assert.equal(
    parsePassage({ title: "Gedig", text: poem }).paragraphs[0].text,
    "Die son kom op,\ndie voëls sing.",
  );
});

test("unverified text formats fall back to the unchanged screen", () => {
  assert.equal(parsePassage({ title: "T", text: "a\n\n\n\nb" }), null);
  assert.equal(parsePassage({ title: "T", text: "a\r\n\r\nb" }), null);
  assert.equal(parsePassage({ title: "T", text: "   " }), null);
  assert.equal(parsePassage({ title: 3, text: "a" }), null);
  assert.equal(parsePassage(null), null);
});

test("the reading frame is used only for passage questions in supported formats", () => {
  const q = (format, passage = ERFENISDAG) => ({
    type: "tap",
    prompt: "P",
    tap: { format, passage, prompt: "P", options: [{ key: "a", text: "A" }] },
  });
  for (const format of [
    "choose_one",
    "best_explanation",
    "true_false",
    "choose_all",
    "order",
    "match",
    "word_bank",
  ])
    assert.ok(readingLayout(q(format)), format);
  assert.equal(readingLayout(q("spell")), null);
  assert.equal(readingLayout(q("build_word")), null);
  assert.equal(readingLayout(q("choose_one", null)), null);
  assert.equal(readingLayout({ type: "multiple_choice", choices: ["1"] }), null);
  assert.equal(readingLayout(null), null);
});

test("the reading frame sends the same answer as before: the option key, nothing else", () => {
  const question = {
    type: "tap",
    tap: {
      format: "best_explanation",
      passage: ERFENISDAG,
      options: ["a", "b", "c"].map((key) => ({ key })),
    },
  };
  assert.ok(readingLayout(question));
  assert.equal(answerFor(question, { keys: ["c"] }), "c");
  assert.equal(answerFor(question, { keys: [] }), null);
});

test("interface words exist in English and Afrikaans", () => {
  const en = chrome(0);
  const af = chrome(1);
  assert.deepEqual(Object.keys(en), Object.keys(af));
  assert.equal(af.readingTab, "Leesstuk");
  assert.equal(af.questionTab, "Vraag");
  assert.equal(af.goToQuestion, "Gaan na die vraag");
  assert.equal(af.confirm, "Bevestig my antwoord");
  assert.equal(en.readingTab, "Reading");
  assert.equal(en.confirm, "Confirm answer");
  for (const words of [en, af]) for (const w of Object.values(words)) assert.ok(w.trim());
});
