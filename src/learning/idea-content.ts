/**
 * The teaching content for the fraction ideas (Stage 49b-3): its shape, checked with Zod, and a
 * loader. The content itself is DATA (data/diagnostics/grade6_fractions_ideas.json), reviewed
 * by a teacher like other content, never code.
 *
 * Release (plan 8.4): the file's status starts as "draft". Nothing in it is shown to a child
 * until the teacher has approved it; the child screens (49b-4, 49b-5) will check the status.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { IDEAS, REASON_IDEAS, type ReasonCode } from "./fractions-ideas";
import { IdeaPicture, Text, type Lang } from "./idea-pictures";

export const CONTENT_FILE = join(process.cwd(), "data/diagnostics/grade6_fractions_ideas.json");
export const CONTENT_STATUS = ["draft", "in_review", "approved", "retired"] as const;

const Screen = z.object({ text: Text, picture: IdeaPicture });
const Explanation = z.object({ approach: Text, screens: z.array(Screen).min(3).max(5) });
const REASON_CODES = Object.keys(REASON_IDEAS) as [ReasonCode, ...ReasonCode[]];
/** A generous cap on flagged check-up questions, so "selective" stays selective. */
const FLAGGED_ITEMS_MAX = 12;

export const IdeaContent = z.object({
  status: z.enum(CONTENT_STATUS),
  version: z.string().min(1),
  topicCode: z.string().min(1),
  note: z.string(),
  /** The curriculum documents the content was checked against, with pages (revision 2). */
  sources: z
    .array(
      z.object({
        document: z.string().min(1),
        version: z.string().min(1),
        pages: z.string().min(1),
        says: z.string().min(1),
        usedFor: z.array(z.enum(IDEAS)).min(1),
      }),
    )
    .min(1),
  ideas: z
    .array(
      z.object({
        code: z.enum(IDEAS),
        name: Text,
        child: Text,
        A: Explanation,
        /** B must be a different way in (founder review): say how, for the teacher to judge. */
        B: Explanation.extend({
          differs: z.object({
            kind: z.enum(["representation", "strategy", "both"]),
            note: z.string().min(20),
          }),
        }),
      }),
    )
    .length(IDEAS.length),
  checks: z
    .array(
      z.object({
        key: z.string().regex(/^I[1-8]_[a-z_]+$/),
        idea: z.enum(IDEAS),
        /** What the check is meant to test, for the teacher. */
        tests: z.string().min(1),
        prompt: Text,
        /** Words in choices, with {placeholders} the code fills in. */
        words: z.record(z.string(), Text).default({}),
      }),
    )
    .min(IDEAS.length),
  reasons: z.object({
    title: Text,
    intro: Text,
    skip: Text,
    words: z.record(z.enum(REASON_CODES), Text),
    forKind: z.record(z.string(), z.array(z.enum(REASON_CODES)).min(3).max(5)),
    /**
     * Founder decision 271: the check-up questions content flags "askReason", with the choices
     * shown (3 to 5, always "I guessed" and "I'm not sure"). Flagged here, not in
     * grade6_fractions.json, because that file belongs to the frozen diagnostic system.
     */
    checkup: z.object({
      note: z.string().min(20),
      items: z
        .array(
          z.object({
            skill: z.string().min(1),
            category: z.enum(["conceptual", "procedural", "application", "misconception_check"]),
            generator: z.string().min(1),
            askReason: z.literal(true),
            choices: z
              .array(z.enum(REASON_CODES))
              .min(3)
              .max(5)
              .refine((c) => c.includes("guessed") && c.includes("not_sure"), {
                message: 'Choices must include "guessed" and "not_sure".',
              })
              .refine((c) => new Set(c).size === c.length, { message: "A choice is repeated." }),
          }),
        )
        .max(FLAGGED_ITEMS_MAX),
    }),
  }),
  messages: z.record(z.string(), Text),
});
export type IdeaContent = z.infer<typeof IdeaContent>;
export type IdeaCheckContent = IdeaContent["checks"][number];

export function readIdeaContent(path = CONTENT_FILE): IdeaContent {
  return IdeaContent.parse(JSON.parse(readFileSync(/* turbopackIgnore: true */ path, "utf8")));
}

/** Fill {placeholders}; a missing value is an error, never a blank on a child's screen. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => {
    if (!(k in vars)) throw new Error(`No value for {${k}} in "${template}"`);
    return String(vars[k]);
  });
}

export const say = (t: Text, lang: Lang) => t[lang];

/** Content may reach children only once a teacher has approved it (plan 8.4). */
export function releasable(c: Pick<IdeaContent, "status">): boolean {
  return c.status === "approved";
}
