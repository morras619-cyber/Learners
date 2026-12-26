// Maintainer-only (MIF3.2R, read-aloud architecture; founder, 21 December 2026). Lists every line a
// child can hear in the D1 lessons (and, since MIF3.3, the D2 decimal lessons), in English and Afrikaans, so that recorded teaching audio can be
// tied to the exact approved wording and its version (docs/standards/read-aloud-audio.md).
//
// Each entry names the line (lesson, scene or question, and which line), its locale, the exact text,
// a hash of that text, the script revision, and the clip it needs. A clip is identified by the
// locale and the text alone, so the same sentence is recorded once and reused wherever it appears.
// If a word changes, the hash changes and the old clip no longer matches: it can never be played
// for new wording. Nothing here records, buys or plays audio.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const MIF3 = "../../docs/specs/master-teaching-library/mif3/";
// Each demonstration: its script (lessons and revision) and the rules that check it.
const DEMOS = {
  d1: { ...require(`${MIF3}d1-place-value.cjs`), script: require(`${MIF3}child-script.cjs`) },
  d2: { ...require(`${MIF3}d2-decimals.cjs`), script: require(`${MIF3}decimal-script.cjs`) },
};

const LOCALES = ["en", "af"];
// A slow, clear teaching pace for young children (an estimate for planning only, not a measurement).
const WORDS_PER_SECOND = 2;
const PAUSE_SECONDS = 0.5;

const sha = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const isLine = (v) => v && typeof v === "object" && typeof v.en === "string" && typeof v.af === "string";

/** The clip a line needs: locale and exact text only, so identical lines share one recording. */
function clipId(locale, text) {
  return `${locale}-${sha(`${locale}\n${text}`).slice(0, 16)}`;
}

/** Every English/Afrikaans line inside a scene or question, with the path that names it. */
function linesOf(node, at, out = []) {
  if (isLine(node)) out.push({ at, line: node });
  else if (Array.isArray(node)) node.forEach((v, i) => linesOf(v, `${at}[${i}]`, out));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) linesOf(v, at ? `${at}.${k}` : k, out);
  return out;
}

function build(demo = "d1") {
  const { lessons, REVISION, script } = DEMOS[demo];
  const entries = [];
  for (const l of lessons()) {
    assert.deepEqual(script.validateLesson(l), [], `${l.lessonId} breaks a child-centred rule`);
    const parts = [
      ...l.scenes.map((s) => ({ owner: `scene:${s.id}`, node: { say: s.say, do: s.do } })),
      ...l.tasks.map((t) => ({ owner: `task:${t.id}`, node: { say: t.say } })),
    ];
    for (const p of parts)
      for (const { at, line } of linesOf(p.node, ""))
        for (const locale of LOCALES) {
          const text = line[locale];
          entries.push({
            key: `${l.lessonId}/${p.owner}/${at}`,
            lessonId: l.lessonId,
            locale,
            text,
            textHash: sha(text),
            revision: REVISION,
            clip: clipId(locale, text),
            // Numerals are read as words by the voice ("40" as "forty" / "veertig"); listed so a
            // reviewer can check each one is spoken correctly.
            numbers: text.match(/\d+(?:,\d+)?/g) ?? [], // decimals keep their comma: "0,25"
            estSeconds: Math.round(((script.words(text).length || 1) / WORDS_PER_SECOND + PAUSE_SECONDS) * 10) / 10,
          });
        }
  }
  const clips = new Map();
  for (const e of entries) if (!clips.has(e.clip)) clips.set(e.clip, e);
  const sum = (xs) => Math.round(xs.reduce((a, e) => a + e.estSeconds, 0));
  return {
    revision: REVISION,
    entries,
    summary: {
      lines: entries.length,
      clips: clips.size,
      clipsByLocale: Object.fromEntries(LOCALES.map((loc) => [loc, [...clips.values()].filter((e) => e.locale === loc).length])),
      estSecondsOfAudio: sum([...clips.values()]),
    },
  };
}

/**
 * Which clip may play for a line: only a clip recorded for exactly this text, and approved for
 * exactly this text. Anything else (no clip, new wording, an unapproved recording) returns null,
 * and the preview falls back to the device's voice; a release build would show the words only.
 */
function playableClip(entry, recorded) {
  const r = recorded[entry.clip];
  if (!r || r.textHash !== entry.textHash || r.approved !== true) return null;
  return r;
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node audio-manifest.cjs /absolute/manifest.json [d1|d2]");
  const m = build(process.argv[3] ?? "d1");
  writeFileSync(target, JSON.stringify(m, null, 2));
  console.log(JSON.stringify(m.summary));
}
module.exports = { build, clipId, playableClip, sha };
