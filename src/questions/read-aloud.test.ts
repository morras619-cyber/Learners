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
import { clipIdFor, textHash } from "./read-aloud-ids";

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
    map.set(text, { clip, textHash: textHash(text), approved: true, ...r });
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

  it("the question screen reads only the prompt", () => {
    const card = readFileSync("src/app/kids/practice/[sessionId]/QuestionCard.tsx", "utf8");
    const uses = card.match(/<ReadToMe[\s\S]*?\/>/g) ?? [];
    expect(uses.length).toBe(1);
    expect(uses[0]).toMatch(/text=\{prompt\}/);
  });

  it("every recorded clip is approved for its current words and correctly named", () => {
    for (const lang of ["en", "af"] as const)
      for (const [text, r] of RECORDED[lang]) {
        expect(r.clip, text).toBe(clipIdFor(lang, text));
        expect(r.textHash, text).toBe(textHash(text));
      }
  });
});
