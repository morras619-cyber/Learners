// Registers language content added after the RG2C freeze and WUI3R (FD-0127, FD-0129, 1 January 2027).
//   node docs/mobile/reading-genre-audit/rg2/register-later-additions.cjs   (from any folder)
// It writes only later-additions.json. The frozen records are never edited: a registered passage
// that gains questions keeps its own sealed question set, and the new ones are sealed here.
// New passages wait for an independent genre review and keep the existing reading renderer.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "../../../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const hash = (v) => crypto.createHash("sha256").update(JSON.stringify(v), "utf8").digest("hex");
const subjects = ["afrfal", "engfal", "enghl", "afrhl"];
const dir = "docs/mobile/reading-genre-audit/rg2/";

// Classified by Claude from the full text on 1 January 2027.
const genres = {
  "afrhl/grade4 t1-boekdokters": ["notice", "event_poster"],
  "afrhl/grade4 t1-stilklok": ["story", "short_narrative"],
  "afrhl/grade4 t1-nuwehuis": ["story", "novel_extract"],
  "afrhl/grade4 t4-leesbus": ["newspaper", null],
  "afrhl/grade5 t1-trekker": ["poetry", null],
  "afrhl/grade5 t2-sneeu": ["weather", null],
  "afrhl/grade7 t4-skoenmaker": ["story", "short_narrative"],
  "afrfal/grade4 t1-reenjas": ["story", "short_narrative"],
  "afrfal/grade4 t1-voerbak": ["data", "survey_table"],
  "afrfal/grade4 t2-trein": ["poetry", null],
  "afrfal/grade4 t2-fiets": ["dialogue", "scripted_dialogue"],
  "afrfal/grade4 t2-boekmerk": ["instructions", null],
  "afrfal/grade4 t4-flits": ["story", "short_narrative"],
  "afrfal/grade5 t1-bankie": ["newspaper", null],
  "afrfal/grade5 t1-kamp": ["story", "novel_extract"],
  "afrfal/grade5 t2-drup": ["drama", "stage"],
  "afrfal/grade5 t2-golwe": ["weather", null],
  "afrfal/grade5 t4-dorpsfees": ["schedule", null],
  "afrfal/grade6 t2-viool": ["story", "short_narrative"],
  "afrfal/grade6 t2-mis": ["weather", null],
  "afrfal/grade7 t4-tweedekans": ["advertisement", null],
};

const registered = new Map();
for (const f of [...subjects, "integration-additions"])
  for (const r of read(dir + f + ".json").records)
    registered.set(JSON.stringify([r.source, r.key]), r);

const passages = [];
const questions = [];
for (const s of subjects)
  for (const n of fs.readdirSync(path.join(root, "data/questions", s)).sort()) {
    if (!/^grade[1-7]\.json$/.test(n)) continue;
    const source = "data/questions/" + s + "/" + n;
    const bank = read(source);
    const writtenSource = source.replace(".json", "-written.json");
    const written = fs.existsSync(path.join(root, writtenSource)) ? read(writtenSource) : {};
    for (const [key, langs] of Object.entries(bank.passages || {})) {
      const linked = [
        ...bank.questions.map((question) => ({ source, question })),
        ...(written.passages?.[key] ? [] : written.questions || []).map((question) => ({
          source: writtenSource,
          question,
        })),
      ].filter((x) => x.question.passage === key);
      const seal = (list) => ({
        questionSources: list.map((x) => ({ source: x.source, id: x.question.id })),
        questionSetSha256: hash(list),
      });
      const old = registered.get(JSON.stringify([source, key]));
      if (old) {
        const known = new Set(old.questionSources.map((q) => JSON.stringify([q.source, q.id])));
        const extra = linked.filter((x) => !known.has(JSON.stringify([x.source, x.question.id])));
        if (extra.length) questions.push({ passageId: old.passageId, source, key, ...seal(extra) });
        continue;
      }
      const name = s + "/" + n.replace(".json", "") + " " + key;
      const genre = genres[name];
      if (!genre) throw new Error("Unclassified passage: " + name);
      for (const [language, p] of Object.entries(langs)) {
        if (typeof p?.text !== "string") continue;
        passages.push({
          passageId: [s, "G" + n[5], "CORE", key, language].join("-").toUpperCase(),
          source,
          key,
          language,
          title: p.title,
          genre: genre[0],
          subtype: genre[1],
          verification: "later_addition_pending_review",
          review: "genre_classified_pending_independent_review",
          runtimeEligible: false,
          visualReview: "not_started",
          illustration: null,
          passageSha256: hash([p.title, p.text]),
          ...seal(linked),
        });
      }
    }
  }
const out = {
  version: "RG2-later-additions-v1",
  scope:
    "Content added after the RG2C freeze. New passages are not part of any genre rollout until an independent genre review accepts them.",
  passages,
  questions,
};
fs.writeFileSync(path.join(root, dir, "later-additions.json"), JSON.stringify(out, null, 2) + "\n");
console.log({ passages: passages.length, passagesWithNewQuestions: questions.length });
