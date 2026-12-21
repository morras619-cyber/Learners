/**
 * WPF validation requirements (MIF1, founder approval 20 December 2026): the record every
 * teaching intervention must carry before it can be reviewed. See
 * docs/standards/wraggies-pedagogical-framework.md, section 7.
 *
 * An intervention is a way of teaching one difficulty (an MTL lesson, an alternative lesson, a
 * worked example, a guided step). The MTL holds the teaching itself; this record holds WHY it
 * should work, what it must show, how help is withdrawn, how independence is then checked, and
 * who has reviewed it. No record exists yet: MIF1 sets the rules, it does not add teaching.
 *
 * Nothing here is read by the app. A record that passes these checks is still a draft, and a
 * record file can never say "approved": only the founder approves, in the admin screen
 * (educational-standards.md sections 0.5 and 3). `approvalProblems` lists what must be true
 * before the founder may be asked.
 *
 * What these checks cannot do: judge whether a rationale is specific and true, whether a source
 * supports a claim, or whether the teaching helps children. Those are review passes, and in the
 * end real-child evidence.
 */
import { z } from "zod";
import { independence, type AnswerFacts } from "@/learning/independence";

export const REVIEW_PASSES = [
  "mathematical-accuracy",
  "pedagogical-suitability",
  "curriculum-compliance",
  "language-en",
  "language-af",
  "developmental-appropriateness",
] as const;
export type ReviewPass = (typeof REVIEW_PASSES)[number];

/** How the idea is presented: concrete objects, pictures, symbols, spoken or written words. */
export const MODES = ["concrete", "picture", "symbol", "words"] as const;
/** The mathematical model the teaching uses (CAPS IP p.71: region or area, length, sets). */
export const MODELS = ["area", "set", "length", "number-line", "bar", "table", "none"] as const;
/** The everyday setting, if any. */
export const CONTEXTS = ["none", "money", "food", "measurement", "time", "other"] as const;
/** What an alternative changes compared with the teaching that did not work. */
export const CHANGES = [
  "model",
  "mode",
  "strategy",
  "context",
  "step-size",
  "prerequisite-step-back",
] as const;
/** Other reasons for a wrong answer that this intervention does NOT address (standards 5). */
export const NOT_FOR = ["slip", "guess", "misreading", "language", "not-yet-taught"] as const;
/** Support levels, most to least. The last step is still supported practice (see fading). */
export const SUPPORT = ["full", "partial", "prompt", "unprompted-practice"] as const;
export const BANDS = { foundation: [1, 2, 3], intermediate: [4, 5, 6], senior: [7] } as const;

const text = (min: number) => z.string().trim().min(min);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const ID = /^INT-[A-Z]{2,4}-\d{3}-[A-Z]$/;

const CheckSchema = z.object({
  what: text(10),
  /** How it differs from what was taught; new numbers alone is not enough (standards 1.3). */
  differsBy: z.array(z.enum(["numbers", "wording", "context", "picture", "form"])).min(1),
  /** Mix-up codes a wrong answer would show are still there (each must be in rationale.mixUpCodes). */
  revealsMixUps: z.array(z.string()).min(1),
});

/**
 * The immediate check is asked inside the teaching session. Since MIF1.2 the Brain also marks
 * first tries after teaching of the skill (a lesson, hints practice or a journey sitting that
 * South African day; help earlier in the session) as "after teaching" (afterTeachingFlags in
 * src/learning/brain.ts), so a separate session cannot turn it into independent evidence either.
 */
const ImmediateCheckSchema = CheckSchema.extend({
  /** A numbers-only twin is allowed here: it is never counted as independent evidence. */
  recordedIn: z.literal("teaching-session"),
});

/**
 * The five kinds of evidence an intervention plans for, kept apart (founder, MIF1.1). Each
 * says which answer facts it produces for src/learning/independence.ts (the frozen rule) and
 * what it may count towards. Only the Brain (src/learning/brain.ts) turns answers into levels.
 */
export const CHECK_EVIDENCE = {
  guided: {
    facts: { attempt: "first", supportedActivity: true, afterTeaching: true },
    countsTowards: "Getting it at most (help during the steps)",
  },
  immediate: {
    facts: { attempt: "first", afterTeaching: true },
    countsTowards: "Getting it at most: right now, alone, but straight after teaching",
  },
  laterIndependent: {
    facts: { attempt: "first" },
    countsTowards: "Can do it alone, if the Brain's rule is met over different questions and days",
  },
  retention: {
    facts: { attempt: "first" },
    countsTowards: "Remembers it, when the Brain's later-check rule (BRAIN_RULES.remembers) is met",
  },
  transfer: {
    facts: { attempt: "first" },
    countsTowards:
      "Can use it: the idea in an unfamiliar context (standards 1.3); not yet given by the Brain (part 49f)",
  },
} as const satisfies Record<string, { facts: AnswerFacts; countsTowards: string }>;

/** True when a check of this kind can be independent evidence under the frozen rule. */
export function checkIsIndependent(kind: keyof typeof CHECK_EVIDENCE): boolean {
  return independence(CHECK_EVIDENCE[kind].facts).independent;
}

const Citation = z.object({
  /** Author(s), year, title, and journal, publisher or DBE document. */
  reference: text(10),
  /** Page or section; required for a CAPS, ATP or DBE citation. */
  page: z.string().trim().min(1).nullable(),
  /** What the source supports, in one sentence, naming the difficulty or representation. */
  supports: text(10),
  /** Set true only by a person who checked the claim against the source (code cannot enforce this). */
  verified: z.boolean(),
});

const ReviewSchema = z.object({
  pass: z.enum(REVIEW_PASSES),
  /** AI agents review; a qualified human teacher reviews; only the founder approves. */
  by: z.enum(["ai-agent", "human-teacher"]),
  /** Agent name, or the teacher's name (standards 2: named, with role and date). */
  reviewer: text(2),
  /** Required for a human teacher, e.g. "Intermediate Phase mathematics teacher". */
  role: z.string().trim().min(3).nullable(),
  /** Required true for a human language-af pass. */
  firstLanguageAfrikaans: z.boolean().nullable(),
  /** The recordVersion this review saw. A review of an older version does not count. */
  recordVersion: z.number().int().min(1),
  date,
  result: z.enum(["pass", "changes-needed", "fail"]),
  notes: text(3),
});
export type Review = z.infer<typeof ReviewSchema>;

/**
 * The founder's rule: teaching shows the numbers, the operation, why that operation, and the
 * relationship. Ideas with no operation (what a denominator means, equal parts, size) use
 * "concept" instead, so no procedure is forced onto them.
 */
const Shows = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("operation"),
    numbers: text(3),
    operation: text(3),
    whyThisOperation: text(15),
    relationship: text(10),
  }),
  z.object({
    kind: z.literal("concept"),
    whatToNotice: text(10),
    relationship: text(10),
    whyItMatters: text(15),
  }),
]);

/** Who checked curriculum placement before a demonstration (founder, MIF3.2: mandatory). */
const CurriculumCheck = z.object({
  by: text(2),
  date,
  result: z.enum(["fits", "fits-with-note", "does-not-fit"]),
  note: text(5),
});

/**
 * MIF3.2 additions (founder approval, 21 December 2026; docs/standards/mif3-teaching-architecture.md
 * section 2). They make the founder's eleven elements explicit. Every existing check stays.
 */
const Mif3Fields = {
  /** The conceptual understanding the child should leave with, in one or two sentences. */
  understanding: text(20),
  /** The MIF3 strategy this teaching realises (data/curriculum/teaching), if any. */
  strategyId: z
    .string()
    .regex(/^ST-[A-Z]{2,4}-\d{2}$/)
    .nullable(),
  /** Prerequisites from the difficulty taxonomy, and the intervention that steps back to each. */
  prerequisites: z.array(
    z.object({
      id: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
      skillMapPath: z.array(text(3)).min(1),
      stepBack: z.string().regex(ID).nullable(),
    }),
  ),
  /** Where the curriculum places it. A CAPS, ATP or DBE source needs a page. */
  curriculum: z.object({
    objectiveIds: z.array(text(3)).min(1),
    source: text(5),
    page: z.string().trim().min(1).nullable(),
    /** Required before a demonstration is built (demonstrationProblems). */
    checked: CurriculumCheck.nullable(),
  }),
  /** Which numbers, quantities or operations are highlighted, and why each matters. */
  highlighting: z
    .array(z.object({ target: text(1), role: z.enum(["focus", "hold"]), why: text(15) }))
    .min(1),
  /** What the child does. Watching and tapping Continue are not participation. */
  participation: z
    .array(z.object({ action: text(3), onModel: z.boolean(), purpose: text(10) }))
    .min(1),
  /** Prediction, "why" and "show me" questions inside teaching: guided evidence only. */
  guidedChecks: z
    .array(
      z.object({
        ask: text(10),
        kind: z.enum(["predict", "why", "show"]),
        revealsMixUps: z.array(z.string()),
      }),
    )
    .min(1),
};

export const InterventionRecordSchema = z.object({
  ...Mif3Fields,
  /** INT-<difficulty ID>-<letter>, e.g. INT-FR-004-B. Never renumbered. */
  id: z.string().regex(ID),
  /** Goes up by one with every change; reviews name the version they saw. */
  recordVersion: z.number().int().min(1),
  /** Who wrote it (agent name or person). Nobody reviews their own work. */
  writtenBy: text(2),
  difficultyId: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
  /** The MTL lesson that holds the teaching. */
  mtlLessonId: text(3),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  role: z.enum(["first-teaching", "alternative", "worked-example", "guided-step"]),
  /** For an alternative: the intervention that did not work and this one replaces. */
  alternativeTo: z.string().regex(ID).nullable(),
  approach: z.object({
    mode: z.array(z.enum(MODES)).min(1),
    model: z.enum(MODELS),
    context: z.enum(CONTEXTS),
    strategy: text(10),
    /** Alternatives only: what is genuinely different. */
    changes: z.array(z.enum(CHANGES)),
    /** Alternatives only: why the first way may not have reached this child. */
    whyFirstMayHaveFailed: z.string().trim().nullable(),
  }),
  shows: Shows,
  /** Why it should work for THIS difficulty. Specificity is judged in the pedagogy pass. */
  rationale: z.object({
    /** What the child is probably thinking. */
    learnerThinking: text(20),
    /** How this teaching meets that thinking. */
    whyThisConfrontsIt: text(30),
    /** Mix-up codes this teaches against; each must belong to the difficulty in the registry. */
    mixUpCodes: z.array(z.string().regex(/^[A-Z][A-Z0-9_]+$/)).min(1),
    /** Other causes of a wrong answer this does not address. */
    notFor: z.array(z.enum(NOT_FOR)),
  }),
  evidence: z.object({
    basis: z.enum(["research-supported", "curriculum-guided", "experimental"]),
    citations: z.array(Citation),
    /** For experimental approaches: what learner evidence would show it works, or not. */
    experimentPlan: z.string().trim().nullable(),
  }),
  /** Help withdrawn step by step within this one planned intervention. */
  fading: z.array(z.object({ step: text(5), support: z.enum(SUPPORT) })).min(2),
  /**
   * Optional: a check in the same sitting, right after fading, with no help. Allowed and useful
   * (does the child manage alone right now?), but the answer is after_teaching, so it never
   * counts towards "Can do it alone" or mastery (CHECK_EVIDENCE).
   */
  immediateCheck: ImmediateCheckSchema.nullable(),
  /**
   * Required: in a later sitting, so the answer can be independent evidence
   * (src/learning/independence.ts). The Brain decides what it adds up to.
   */
  laterIndependentCheck: CheckSchema.extend({ when: z.literal("later-sitting") }),
  transfer: CheckSchema.extend({ unfamiliarBecause: text(15) }),
  /** WHAT the later check asks. WHEN is the Brain's rule (BRAIN_RULES.remembers), never ours. */
  retention: z.object({ laterCheck: text(10) }),
  developmentalFit: z.object({
    band: z.enum(["foundation", "intermediate", "senior"]),
    readingLoad: text(5),
    why: text(10),
  }),
  reviews: z.array(ReviewSchema),
  /** A record file is draft or in_review. Approval lives in the admin screen, by the founder. */
  status: z.enum(["draft", "in_review"]),
});
export type InterventionRecord = z.infer<typeof InterventionRecordSchema>;

/** What the record is checked against. Required: a record is never checked without the registry. */
export type RegistryContext = {
  /** Difficulty ID -> its mix-up codes, from the difficulty registry. */
  difficulties: Map<string, string[]>;
  /** Difficulty ID -> its prerequisite difficulty IDs (e.g. from taxonomy r2), when known. */
  prerequisites?: Map<string, string[]>;
  /** Other intervention records, to check alternatives against their whole chain. */
  others: InterventionRecord[];
};

/** Same question text, ignoring case, spaces and punctuation (fraction slashes are kept). */
const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^\p{L}\p{N}/]+/gu, " ")
    .trim();
const same = (a: string, b: string) => plain(a) === plain(b);

/** The latest review for each pass and reviewer kind, counting only the current recordVersion. */
export function currentReviews(r: InterventionRecord): Review[] {
  const latest = new Map<string, Review>();
  for (const v of r.reviews) {
    if (v.recordVersion !== r.recordVersion) continue;
    const key = `${v.pass}|${v.by}`;
    const prev = latest.get(key);
    if (!prev || v.date >= prev.date) latest.set(key, v);
  }
  return [...latest.values()];
}

/** Everything that stops a record being valid, beyond its shape. Empty means it passes. */
export function interventionProblems(r: InterventionRecord, ctx: RegistryContext): string[] {
  const p: string[] = [];
  if (!r.id.startsWith(`INT-${r.difficultyId}-`)) p.push("id does not match difficultyId");
  const codes = ctx.difficulties.get(r.difficultyId);
  if (!codes) p.push(`difficulty ${r.difficultyId} is not in the registry`);
  else
    for (const c of r.rationale.mixUpCodes)
      if (!codes.includes(c)) p.push(`mix-up code ${c} does not belong to ${r.difficultyId}`);

  // A genuinely different way: compared with the whole chain, not just the one before.
  const { approach } = r;
  if (r.role === "alternative") {
    if (!r.alternativeTo)
      p.push("an alternative must set alternativeTo to the intervention it replaces");
    const chain: InterventionRecord[] = [];
    let next = r.alternativeTo;
    while (next && !chain.some((c) => c.id === next)) {
      const id = next;
      const found = ctx.others.find((o) => o.id === id);
      if (!found) {
        p.push(`unknown alternativeTo ${id}`);
        break;
      }
      chain.push(found);
      next = found.alternativeTo;
    }
    const base = chain[0];
    if (approach.changes.length === 0)
      p.push("an alternative must say what it changes (model, mode, strategy, context, ...)");
    if ((approach.whyFirstMayHaveFailed ?? "").length < 30)
      p.push("an alternative must say why the first way may not have reached the child");
    if (base) {
      if (base.difficultyId !== r.difficultyId) p.push("alternative teaches another difficulty");
      for (const a of chain) {
        if (same(a.approach.strategy, approach.strategy))
          p.push(`alternative repeats the strategy of ${a.id}: the teaching method must change`);
        if (approach.changes.includes("model") && a.approach.model === approach.model)
          p.push(`alternative returns to the ${approach.model} model already used in ${a.id}`);
        if (approach.changes.includes("context") && a.approach.context === approach.context)
          p.push(`alternative returns to the ${approach.context} context already used in ${a.id}`);
      }
      // Adding only words or symbols is the same picture explained again, not a new way.
      if (approach.changes.includes("mode")) {
        const fresh = approach.mode.filter(
          (m) => !base.approach.mode.includes(m) && m !== "words" && m !== "symbol",
        );
        if (fresh.length === 0)
          p.push("a mode change must add concrete or picture work, not only words or symbols");
      }
    }
  } else {
    if (r.alternativeTo) p.push('alternativeTo must be null unless role is "alternative"');
    if (approach.changes.length > 0 || approach.whyFirstMayHaveFailed)
      p.push("changes and whyFirstMayHaveFailed are for alternatives only");
  }

  const { basis, citations, experimentPlan } = r.evidence;
  if (basis === "research-supported" && citations.length === 0)
    p.push("research-supported needs at least one citation");
  if (
    basis === "curriculum-guided" &&
    !citations.some((c) => /CAPS|ATP|DBE/.test(c.reference) && c.page)
  )
    p.push("curriculum-guided needs a CAPS, ATP or DBE citation with a page");
  if (basis === "experimental" && !experimentPlan?.trim())
    p.push(
      "experimental needs an experimentPlan saying what learner evidence would show it works or not",
    );

  // Fading: help only decreases within one plan (a design choice, WPF 6.3), with a real middle step.
  const f = r.fading;
  if (f[f.length - 1].support !== "unprompted-practice")
    p.push("fading must end with unprompted practice");
  if (f[0].support === "unprompted-practice")
    p.push("fading must start with help (the first step cannot be unprompted practice)");
  if (!f.slice(0, -1).some((s) => s.support === "partial" || s.support === "prompt"))
    p.push("fading needs a partial or prompt step: never jump from watching to working alone");
  for (let i = 1; i < f.length; i++)
    if (SUPPORT.indexOf(f[i].support) < SUPPORT.indexOf(f[i - 1].support))
      p.push(`fading step ${i + 1} adds help back: withdraw it gradually`);

  // Keep the checks apart (MIF1.1 assessment review, findings 2-5).
  const later = r.laterIndependentCheck;
  if (later.differsBy.every((d) => d === "numbers"))
    p.push("the later independent check must differ by more than new numbers");
  if (!r.transfer.differsBy.includes("context"))
    p.push("the transfer task must put the idea in a new context (differsBy includes context)");
  const checks: [string, string][] = [
    ["the immediate check", r.immediateCheck?.what ?? ""],
    ["the later independent check", later.what],
    ["the transfer task", r.transfer.what],
    ["the retention check", r.retention.laterCheck],
  ];
  for (let i = 0; i < checks.length; i++)
    for (let j = i + 1; j < checks.length; j++)
      if (checks[i][1] && same(checks[i][1], checks[j][1]))
        p.push(`${checks[j][0]} repeats ${checks[i][0]}: use a new question`);
  for (const c of [r.immediateCheck, later, r.transfer])
    for (const code of c?.revealsMixUps ?? [])
      if (!r.rationale.mixUpCodes.includes(code))
        p.push(`check reveals ${code}, which is not in rationale.mixUpCodes`);

  // Developmental fit: one band, and the Foundation limits (CAPS FP pp.9, 23; standards 1.1).
  const band: readonly number[] = BANDS[r.developmentalFit.band];
  for (const g of r.grades)
    if (!band.includes(g)) p.push(`grade ${g} is outside the ${r.developmentalFit.band} band`);
  if (r.developmentalFit.band === "foundation") {
    if (!approach.mode.includes("concrete") && !approach.mode.includes("picture"))
      p.push("Foundation teaching needs concrete or picture work");
    if (r.difficultyId.startsWith("FR-") && approach.mode.includes("symbol"))
      p.push(
        "no fraction symbols for Grade 1-3 learners: fraction names in words with a picture (CAPS FP p.9; framework 9.3)",
      );
  }

  // MIF3.2: the elements the founder listed (architecture section 2).
  if (!r.highlighting.some((h) => h.role === "focus"))
    p.push("highlighting needs a focus: what the child must look at, and why");
  if (approach.model !== "none" && !r.participation.some((x) => x.onModel))
    p.push("the child must act on the model at least once, not only watch or tap Continue");
  for (const g of r.guidedChecks)
    for (const code of g.revealsMixUps)
      if (!r.rationale.mixUpCodes.includes(code))
        p.push(`guided check reveals ${code}, which is not in rationale.mixUpCodes`);
  const cur = r.curriculum;
  if (/CAPS|ATP|DBE|KABV/.test(cur.source) && !cur.page)
    p.push("a CAPS, ATP or DBE curriculum source needs a page");
  if (!/CAPS|ATP|DBE|KABV/.test(cur.source) && cur.source !== "Wraggies default")
    p.push('a curriculum source is CAPS, ATP or DBE with a page, or "Wraggies default"');
  const known = ctx.prerequisites?.get(r.difficultyId);
  for (const q of r.prerequisites) {
    if (known && !known.includes(q.id))
      p.push(`prerequisite ${q.id} is not a prerequisite of ${r.difficultyId} in the taxonomy`);
    if (q.stepBack && !q.stepBack.startsWith(`INT-${q.id}-`))
      p.push(`step back ${q.stepBack} does not teach the prerequisite ${q.id}`);
  }

  // Reviews: nobody reviews their own work; human reviews are named with a role.
  for (const v of r.reviews) {
    if (same(v.reviewer, r.writtenBy)) p.push(`${v.pass} was reviewed by its own writer`);
    if (v.by === "human-teacher" && !v.role) p.push(`human ${v.pass} review has no role`);
    if (v.by === "human-teacher" && v.pass === "language-af" && v.firstLanguageAfrikaans !== true)
      p.push("the human language-af review must be by a first-language Afrikaans teacher");
  }
  if (r.status === "in_review") {
    const current = currentReviews(r);
    for (const pass of REVIEW_PASSES) {
      const ai = current.find((v) => v.pass === pass && v.by === "ai-agent");
      if (!ai) p.push(`in_review needs an AI ${pass} review of version ${r.recordVersion} first`);
      else if (ai.result !== "pass")
        p.push(
          `${pass} review by ${ai.reviewer} is ${ai.result}: set status to draft until it passes`,
        );
    }
  }
  return p;
}

/** What must be true before the founder may be asked to approve (in the admin screen). */
export function approvalProblems(r: InterventionRecord, ctx: RegistryContext): string[] {
  const p = interventionProblems(r, ctx);
  if (r.status !== "in_review") p.push("only an in_review record can go to the founder");
  const current = currentReviews(r);
  for (const pass of REVIEW_PASSES) {
    const human = current.find((v) => v.pass === pass && v.by === "human-teacher");
    if (!human || human.result !== "pass")
      p.push(`needs a human teacher pass for ${pass} on version ${r.recordVersion}`);
  }
  if (r.evidence.citations.some((c) => !c.verified)) p.push("has an unverified citation");
  p.push(...demonstrationProblems(r).filter((x) => !p.includes(x)));
  if (r.evidence.basis === "experimental")
    p.push("an experimental intervention cannot be approved before real-child evidence");
  return p;
}

/**
 * Before a demonstration (a preview of the teaching) is built, curriculum placement must have
 * been checked (founder, MIF3.2: "Verify curriculum placement before creating each
 * demonstration"). A demonstration is still a draft; this is not approval.
 */
export function demonstrationProblems(r: InterventionRecord): string[] {
  const c = r.curriculum.checked;
  if (!c) return ["curriculum placement has not been checked: required before a demonstration"];
  if (c.result === "does-not-fit") return [`curriculum check by ${c.by} says it does not fit`];
  return [];
}
