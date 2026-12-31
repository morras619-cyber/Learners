/**
 * "Read to me" clip ids and playback safety (#63, founder 24 December 2026): different words
 * never share a recording, texts with no words get no clip, outdated or unapproved audio never
 * plays, and no part that could reveal an answer is ever read aloud.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  RECORDED,
  clipUrl,
  mayReadAloud,
  type ReadLanguage,
  type RecordedClip,
} from "./read-aloud";
import { clipIdFor, fileSha256, textHash, verifyRecorded } from "./read-aloud-ids";

const require = createRequire(import.meta.url);

/** Every Grades 1-3 prompt and option text in the question files, per language. */
function foundationTexts(): Record<ReadLanguage, Set<string>> {
  const out = { en: new Set<string>(), af: new Set<string>() };
  const root = "data/questions";
  for (const subject of readdirSync(root, { withFileTypes: true })) {
    if (!subject.isDirectory()) continue;
    for (const g of [1, 2, 3]) {
      const file = join(root, subject.name, `grade${g}.json`);
      if (!existsSync(file)) continue;
      const { questions } = JSON.parse(readFileSync(file, "utf8")) as {
        questions: Record<string, unknown>[];
      };
      for (const q of questions)
        for (const lang of ["en", "af"] as const) {
          const b = q[lang] as { prompt?: unknown; options?: unknown } | undefined;
          if (!b || typeof b !== "object") continue;
          if (typeof b.prompt === "string" && b.prompt.trim()) out[lang].add(b.prompt);
          if (b.options && typeof b.options === "object")
            for (const v of Object.values(b.options))
              if (typeof v === "string" && v.trim()) out[lang].add(v);
        }
    }
  }
  return out;
}

describe("clip ids: one recording per language and exact text", () => {
  it("keeps apart the texts that collided under the old slug ids", () => {
    const pairs: [ReadLanguage, string, string][] = [
      ["af", "Môre", "more"],
      ["af", "dae", "daë"],
      ["af", "rooi, blou en groen", "rooi blou, en groen"],
      ["en", "I ran. I fell.", "I ran I fell."],
      ["en", "Which one starts with b?", "Which one starts with B?"],
      ["en", `${"x".repeat(60)} one`, `${"x".repeat(60)} two`], // old ids cut at 60 characters
    ];
    for (const [lang, a, b] of pairs)
      expect(clipIdFor(lang, a), `${a} / ${b}`).not.toBe(clipIdFor(lang, b));
  });

  it("never shares a recording between English and Afrikaans", () => {
    expect(clipIdFor("en", "Kat")).not.toBe(clipIdFor("af", "Kat"));
    expect(clipIdFor("af", "Kat")).toMatch(/^af-[0-9a-f]{16}$/);
  });

  it("gives the same id to the same words (reuse), however they are encoded", () => {
    expect(clipIdFor("af", "Môre")).toBe(clipIdFor("af", "Mo\u0302re")); // NFC and NFD
    expect(clipIdFor("en", " Make the word. ")).toBe(clipIdFor("en", "Make the word."));
  });

  it("gives no clip to a text with no words", () => {
    for (const t of ["", "   ", "!", "■", "• • •", "🍎", "?!"])
      expect(clipIdFor("en", t), t).toBeNull();
  });

  it("has no collision across every Grades 1-3 prompt and option", () => {
    const texts = foundationTexts();
    for (const lang of ["en", "af"] as const) {
      const seen = new Map<string, string>();
      for (const t of texts[lang]) {
        const id = clipIdFor(lang, t);
        if (id === null) continue;
        const other = seen.get(id);
        if (other !== undefined)
          expect(other.normalize("NFC").trim(), `${lang} ${id}`).toBe(t.normalize("NFC").trim());
        seen.set(id, t);
      }
      expect(texts[lang].size).toBeGreaterThan(100); // the files were really read
    }
  });

  it("matches the teaching audio manifest's ids, so teaching and questions share recordings", () => {
    const audio = require("../../review/teaching/audio-manifest.cjs") as {
      build: () => {
        entries: { locale: ReadLanguage; text: string; clip: string; textHash: string }[];
      };
    };
    for (const e of audio.build().entries.slice(0, 40)) {
      expect(clipIdFor(e.locale, e.text)).toBe(e.clip);
      expect(textHash(e.text)).toBe(e.textHash);
    }
  });
});

describe("playback safety", () => {
  const withClip = (lang: ReadLanguage, text: string, r: Partial<RecordedClip>) => {
    const map = RECORDED[lang] as Map<string, RecordedClip>;
    const clip = clipIdFor(lang, text)!;
    map.set(text, {
      clip,
      textHash: textHash(text),
      approved: true,
      approvedTextHash: textHash(text),
      ...r,
    });
    return () => map.delete(text);
  };

  it("plays an approved clip for exactly its words, and nothing else", () => {
    const undo = withClip("en", "Make the word.", {});
    try {
      expect(clipUrl("en", "Make the word.")).toBe(
        `/audio/en/${clipIdFor("en", "Make the word.")}.mp3`,
      );
      expect(clipUrl("en", "Make the words.")).toBeNull(); // changed wording: outdated audio
      expect(clipUrl("af", "Make the word.")).toBeNull(); // other language
    } finally {
      undo();
    }
  });

  it("never plays a clip that is not approved, or that belongs to another language", () => {
    let undo = withClip("en", "Make the word.", { approved: false });
    expect(clipUrl("en", "Make the word.")).toBeNull();
    undo();
    undo = withClip("en", "Make the word.", { clip: clipIdFor("af", "Make the word.")! });
    expect(clipUrl("en", "Make the word.")).toBeNull();
    undo();
  });

  it("never reads an option, hint, explanation or passage aloud, even with an approved clip", () => {
    const undo = withClip("en", "bat", {});
    try {
      expect(clipUrl("en", "bat", "prompt")).not.toBeNull();
      for (const part of ["option", "hint", "why", "passage"] as const) {
        expect(mayReadAloud(part)).toBe(false);
        expect(clipUrl("en", "bat", part), part).toBeNull();
      }
    } finally {
      undo();
    }
  });

  it("never reads a question where reading the word is the task, on either platform (#109)", () => {
    const all = foundationTexts();
    const task = {
      en: [...all.en].filter((t) => /^Find (this|these) word/.test(t)),
      af: [...all.af].filter((t) =>
        /^Soek dié woord|^Watter woord is dieselfde|dieselfde woord\.$/.test(t),
      ),
    };
    expect(task.en.length).toBeGreaterThan(100);
    expect(task.af.length).toBeGreaterThan(300);
    for (const lang of ["en", "af"] as const)
      for (const text of task[lang]) {
        const undo = withClip(lang, text, {});
        expect(clipUrl(lang, text), text).toBeNull();
        undo();
      }
    // Control: an instruction that names no word to find is still read.
    for (const text of ["Pas dieselfde woorde.", "Watter twee is dieselfde woord?"]) {
      const undo = withClip("af", text, {});
      expect(clipUrl("af", text), text).not.toBeNull();
      undo();
    }
  });

  it("the question screen reads only the prompt, and two fixed lines when help opens (#109)", () => {
    const card = readFileSync("src/app/kids/practice/[sessionId]/QuestionCard.tsx", "utf8");
    const uses = card.match(/<ReadToMe[\s\S]*?\/>/g) ?? [];
    const text = (u: string) => /text=\{([^}]*)\}/.exec(u)?.[1];
    const prompts = uses.filter((u) => !u.includes("part="));
    expect(prompts.map(text)).toEqual(["prompt"]);
    const others = uses.filter((u) => u.includes("part="));
    expect(others.every((u) => u.includes('part="help"'))).toBe(true);
    expect(others.map(text).sort()).toEqual(["h.notQuite", "h.nowYou"]);
  });

  it("never plays a clip whose approval was for other words (stale approval)", () => {
    const undo = withClip("en", "Make the word.", { approvedTextHash: textHash("Make a word.") });
    try {
      expect(clipUrl("en", "Make the word.")).toBeNull();
    } finally {
      undo();
    }
    const undo2 = withClip("en", "Make the word.", { approvedTextHash: undefined });
    try {
      expect(clipUrl("en", "Make the word.")).toBeNull();
    } finally {
      undo2();
    }
  });
});

describe("the recordings registry check (verifyRecorded)", () => {
  const audio = (language: ReadLanguage, clip: string) => {
    const file = join("public/audio", language, `${clip}.mp3`);
    return existsSync(file) ? new Uint8Array(readFileSync(file)) : null;
  };

  it("the real registry passes it, with its recordings on disk", () => {
    expect(verifyRecorded(RECORDED, audio)).toEqual([]);
  });

  // A fixture registry, so the check is never vacuous while no clip is recorded yet.
  const text = "Make the word.";
  const bytes = new Uint8Array([1, 2, 3]);
  const good: RecordedClip = {
    clip: clipIdFor("en", text)!,
    textHash: textHash(text),
    approved: true,
    approvedTextHash: textHash(text),
    fileSha256: fileSha256(bytes),
  };
  const registry = (r: Partial<RecordedClip>, t = text) => ({
    en: new Map([[t, { ...good, ...r }]]),
    af: new Map<string, RecordedClip>(),
  });
  const disk = (b: Uint8Array | null) => () => b;

  it("passes a correct entry", () => {
    expect(verifyRecorded(registry({}), disk(bytes))).toEqual([]);
  });

  const bad: [string, ReturnType<typeof registry>, Uint8Array | null, RegExp][] = [
    [
      "a wrong id in the same language",
      registry({ clip: clipIdFor("en", "Make a word.")! }),
      bytes,
      /is not its id/,
    ],
    ["another language's id", registry({ clip: clipIdFor("af", text)! }), bytes, /is not its id/],
    [
      "a wrong text fingerprint",
      registry({ textHash: textHash("Make a word.") }),
      bytes,
      /textHash/,
    ],
    [
      "an approval for other words (stale)",
      registry({ approvedTextHash: textHash("Make a word.") }),
      bytes,
      /stale/,
    ],
    ["a missing recording", registry({}), null, /missing/],
    ["a changed recording", registry({}), new Uint8Array([9, 9]), /not the approved one/],
    [
      "no recording fingerprint",
      registry({ fileSha256: undefined }),
      bytes,
      /not the approved one/,
    ],
    ["text not stored exactly", registry({}, " Make the word."), bytes, /exact read text/],
  ];
  for (const [what, reg, b, why] of bad)
    it(`catches ${what}`, () => {
      const problems = verifyRecorded(reg, disk(b));
      expect(
        problems.some((p) => why.test(p)),
        problems.join(" | "),
      ).toBe(true);
    });
});
