// Lists the later questions (later-additions.json) as held in the phone's reviewed reading
// snapshots, so they keep the existing reading renderer until their own visual review.
//   node docs/mobile/reading-genre-audit/rg2/hold-later-questions.cjs   (from any folder)
// Nothing already reviewed changes: only missing ids are added to an entry's `held` list.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const REASON =
  "FD-0129: added after the presentation review; existing renderer until its own visual review";
const later = new Map(
  readJson("docs/mobile/reading-genre-audit/rg2/later-additions.json").questions.map((r) => [
    r.passageId,
    r,
  ]),
);
let added = 0;
for (const name of fs.readdirSync(path.join(root, "mobile"))) {
  if (!/^(story|drama|information|instructions)-\w+\.json$/.test(name)) continue;
  const entries = readJson("mobile/" + name);
  let touched = false;
  for (const e of entries) {
    const r = later.get(e.passageId);
    if (!r || !Array.isArray(e.held)) continue;
    const listed = new Set(
      ["questions", "held", "written", "writtenQuestions"].flatMap((k) =>
        (e[k] || []).map((q) => q.id),
      ),
    );
    for (const x of r.questionSources) {
      if (listed.has(x.id)) continue;
      const b = readJson(x.source).questions.find((q) => q.id === x.id);
      e.held.push({ id: x.id, format: b.format, prompt: b[e.language].prompt, reason: REASON });
      touched = true;
      added++;
    }
  }
  if (touched)
    fs.writeFileSync(path.join(root, "mobile", name), JSON.stringify(entries, null, 2) + "\n");
}
console.log({ added });
