/** The question files as the rules of kinds.ts see them: for tests and counts only, never the app. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Format } from "@/questions/formats";
import type { Ask } from "./kinds";

type Block = {
  prompt: string;
  options?: Record<string, string>;
  targets?: Record<string, string>;
  hint: string;
};
type Q = {
  id: string;
  format: Format;
  passage?: string;
  answer: string | string[] | Record<string, string>;
  en?: Block;
  af?: Block;
};
type File = {
  subject: string;
  grade: number;
  language?: "en" | "af";
  passages?: Record<string, { en?: { text: string }; af?: { text: string } }>;
  questions: Q[];
};

/** Every tap question once per language children see it in. */
export function askedQuestions(root: string): (Ask & { id: string; targets: string[] })[] {
  const dir = path.join(root, "data/questions");
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.includes(path.sep) && f.endsWith(".json") && !f.includes("written"))
    .sort()
    .flatMap((f) => {
      const file = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as File;
      return file.questions.flatMap((q) =>
        (file.language ? [file.language] : (["en", "af"] as const)).map((language) => {
          const b = (q[language] ?? q.en ?? q.af)!;
          const keys = Array.isArray(q.answer)
            ? q.answer
            : typeof q.answer === "string"
              ? [q.answer]
              : [];
          const passage = q.passage ? file.passages?.[q.passage]?.[language]?.text : undefined;
          return {
            id: q.id,
            subject: file.subject,
            grade: file.grade,
            language,
            format: q.format,
            prompt: b.prompt,
            options: Object.values(b.options ?? {}),
            targets: Object.values(b.targets ?? {}),
            right: q.format === "order" ? [] : keys.map((k) => b.options?.[k] ?? k),
            ...(passage && { passage }),
            hint: b.hint,
          };
        }),
      );
    });
}
