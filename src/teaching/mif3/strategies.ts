/**
 * MIF3.1 (founder approval, 21 December 2026): the proposed teaching strategy library.
 * See docs/standards/mif3-teaching-architecture.md.
 *
 * A strategy is a reusable way of teaching one idea: the representation, what the child does,
 * what is highlighted and why. It is NOT teaching content. The Master Teaching Library (MTL)
 * stays the teaching authority: a strategy becomes teaching only as an MTL lesson, with an
 * intervention record (src/teaching/intervention-record.ts) saying why it should work. The
 * Brain (src/learning/brain.ts) stays the assessment authority: nothing here marks answers,
 * sets levels or counts evidence.
 *
 * Every target is a manifestation in the frozen MIF2 r2 taxonomy, and every mix-up a strategy
 * confronts is one of that manifestation's error patterns. The r2 diagnosis itself is frozen
 * and inactive, so no strategy is chosen for a real child from it.
 *
 * Nothing in the app reads this file. Status is always "proposed".
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import { BANDS, MODELS } from "../intervention-record";
import type { TaxonomyR2 } from "../difficulty/r2/taxonomy";

export const STRATEGY_LIBRARY_FILE = "data/curriculum/teaching/mif3-strategy-library-1.json";

/**
 * Models the Smart Teaching Board renders today (the board frame validator, envelope.cjs checkModel).
 * A strategy that needs another model says so: the picture is designed by Astra (graphics
 * authority, issue #2) before any demonstration uses it.
 */
export const BOARD_MODELS = ["pieces", "counters", "groups", "numberLine", "grid"] as const;
/** Symbols and words only, no model: the board shows the number sentence alone. */
export const NO_MODEL = "none";
/** Models a strategy may need that the board does not have yet. */
export const NEW_MODELS = ["balance", "baseTen", "ruler", "bar", "tenFrame", "table"] as const;
/** What the child does on the board (the board frame validator, checkAction), or a proposed new action. */
export const BOARD_ACTIONS = [
  "movePiece",
  "splitParts",
  "select",
  "regroup",
  "repartition",
  "refineLine",
  "choose",
  "continue",
] as const;
/**
 * "predict": the child commits to an answer before seeing (design rule 2). "explain": the child
 * taps one of a few reasons, never typed text (children type no free text; standards 5 and 7).
 */
export const NEW_ACTIONS = ["exchange", "placeOnBalance", "measure", "predict", "explain"] as const;
/** Actions on the model itself: every strategy needs at least one (design rule 4). */
export const MODEL_ACTIONS = [
  "movePiece",
  "splitParts",
  "select",
  "regroup",
  "repartition",
  "refineLine",
  "exchange",
  "placeOnBalance",
  "measure",
] as const;

/**
 * How each strategy model maps to the intervention record's coarser MODELS list
 * (src/teaching/intervention-record.ts). Counters and groups both map to "set", so the record's
 * "returns to a model already used" check is stricter than the strategy check. MIF3.2 will add the
 * finer board model to the record (architecture section 2).
 */
export const RECORD_MODEL = {
  pieces: "area",
  counters: "set",
  groups: "set",
  numberLine: "number-line",
  grid: "area",
  balance: "set",
  baseTen: "set",
  ruler: "length",
  bar: "bar",
  tenFrame: "set",
  table: "table",
  none: "none",
} as const satisfies Record<string, (typeof MODELS)[number]>;

/** The kind of reasoning the strategy builds (founder: conceptual and procedural together). */
export const REASONING = [
  "relation",
  "quantity",
  "structure",
  "transformation",
  "procedure-from-meaning",
  "estimation",
  "language-to-structure",
] as const;

const text = (min: number) => z.string().trim().min(min);

const Citation = z.object({
  reference: text(10),
  page: z.string().trim().min(1).nullable(),
  supports: text(10),
  /** Only a person who read the source may set this true. Agents never do. */
  verified: z.literal(false),
});

const Highlight = z.object({
  /** What is marked on the board: a number, a quantity, an operation sign or a part of a model. */
  target: text(3),
  /**
   * The existing highlight layers (docs/mobile/integration/26): "focus" (gold outline, "Look")
   * for what matters now, "hold" (dashed lavender, "Keep") for what stays the same.
   */
  role: z.enum(["focus", "hold"]),
  why: text(15),
});

export const StrategySchema = z.object({
  /** ST-<area>-<number>, never renumbered. */
  id: z.string().regex(/^ST-[A-Z]{2,4}-\d{2}$/),
  title: text(8),
  /** r2 manifestation IDs this strategy teaches. */
  targets: z.array(z.string().regex(/^[A-Z]{2,4}-\d{3}$/)).min(1),
  /** r2 error-pattern codes the strategy confronts directly. */
  confronts: z.array(z.string().regex(/^[A-Z][A-Z0-9_]+$/)).min(1),
  /** r2 intervention stub this develops, if any (e.g. "PV-001-T1"). */
  developsStub: z.string().nullable(),
  bands: z.array(z.enum(["foundation", "intermediate", "senior"])).min(1),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  /** In one sentence: what the child should come to understand. */
  understanding: text(25),
  /** The difficulty in the child's own terms: what they are probably thinking. */
  learnerThinking: text(20),
  reasoning: z.enum(REASONING),
  representation: z.object({
    /** Concrete objects, pictures, symbols or words, in the order the strategy uses them. */
    modes: z.array(z.enum(["concrete", "picture", "symbol", "words"])).min(1),
    model: z.enum([...BOARD_MODELS, ...NEW_MODELS, NO_MODEL]),
    /** A familiar setting, if any. */
    context: z.string().trim().nullable(),
  }),
  /** What the child does: at least two actions, so the child works, not only watches. */
  participation: z.array(z.enum([...BOARD_ACTIONS, ...NEW_ACTIONS])).min(2),
  highlighting: z.array(Highlight).min(1),
  /** The moment where the mix-up meets the evidence against it. */
  confrontation: text(25),
  /** The procedure the child records once the meaning is seen (null for a concept with none). */
  procedureFromMeaning: z.string().trim().nullable(),
  /** A question the child answers during teaching to show understanding, not only an answer. */
  guidedCheck: text(15),
  /** Strategies a child is moved to if this one did not reach them, and why each differs. */
  alternatives: z
    .array(z.object({ to: z.string().regex(/^ST-[A-Z]{2,4}-\d{2}$/), differsBy: text(20) }))
    .min(1),
  /** The prerequisite step back, if the difficulty may be an earlier idea not yet in place. */
  stepBack: z
    .object({ manifestation: z.string().regex(/^[A-Z]{2,4}-\d{3}$/), strategy: z.string() })
    .nullable(),
  evidence: z.object({
    basis: z.enum(["research-supported", "curriculum-guided", "experimental"]),
    citations: z.array(Citation),
    experimentPlan: z.string().trim().nullable(),
  }),
  /** What could go wrong with this strategy for a child (an honest limit, never empty). */
  risks: text(20),
  /** Where the grade placement rests: a CAPS or ATP page, or a labelled Wraggies default. */
  curriculum: z.object({
    source: z.string().trim().min(3),
    page: z.string().trim().min(1).nullable(),
    note: text(10),
  }),
  status: z.literal("proposed"),
});
export type Strategy = z.infer<typeof StrategySchema>;

export const StrategyLibrarySchema = z.object({
  version: z.literal("MIF3-strategies-1"),
  status: z.literal("proposed"),
  note: text(20),
  strategies: z.array(StrategySchema).min(1),
});
export type StrategyLibrary = z.infer<typeof StrategyLibrarySchema>;

export function readStrategyLibrary(path = STRATEGY_LIBRARY_FILE): StrategyLibrary {
  return StrategyLibrarySchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

/** A prediction is a "choose" frame shown before the model is revealed: the board has these. */
const DRAWN_AS_CHOOSE = ["predict"];

/** True when the board can show this strategy today (no new model or action needed). */
export function boardReady(s: Strategy): boolean {
  return (
    [...BOARD_MODELS, NO_MODEL].includes(s.representation.model as never) &&
    s.participation.every(
      (a) => (BOARD_ACTIONS as readonly string[]).includes(a) || DRAWN_AS_CHOOSE.includes(a),
    )
  );
}

/** Everything that stops the library being consistent with itself and with the r2 taxonomy. */
export function libraryProblems(lib: StrategyLibrary, taxonomy: TaxonomyR2): string[] {
  const p: string[] = [];
  const byId = new Map(lib.strategies.map((s) => [s.id, s]));
  if (byId.size !== lib.strategies.length) p.push("duplicate strategy id");
  const manifestations = new Map(taxonomy.manifestations.map((m) => [m.id, m]));
  const stubs = new Set(taxonomy.interventions.map((i) => i.id));

  for (const s of lib.strategies) {
    for (const t of s.targets) {
      const m = manifestations.get(t);
      if (!m) {
        p.push(`${s.id}: target ${t} is not an r2 manifestation`);
        continue;
      }
      for (const g of s.grades)
        if (!m.grades.includes(g)) p.push(`${s.id}: grade ${g} is outside ${t}'s grades`);
    }
    for (const code of s.confronts) {
      const e = taxonomy.errorPatterns.find((x) => x.code === code);
      if (!e) p.push(`${s.id}: ${code} is not an r2 error pattern`);
      else if (!s.targets.includes(e.of))
        p.push(`${s.id}: ${code} belongs to ${e.of}, not a target`);
    }
    if (s.developsStub && !stubs.has(s.developsStub))
      p.push(`${s.id}: ${s.developsStub} is not an r2 intervention stub`);

    for (const g of s.grades)
      if (!s.bands.some((b) => (BANDS[b] as readonly number[]).includes(g)))
        p.push(`${s.id}: grade ${g} is in none of its bands`);
    if (s.bands.includes("foundation")) {
      const first = s.representation.modes[0];
      if (first !== "concrete" && first !== "picture")
        p.push(`${s.id}: Foundation teaching starts concrete or with a picture (CAPS FP p.108)`);
    }
    if (!s.highlighting.some((h) => h.role === "focus"))
      p.push(`${s.id}: highlighting needs a focus: what matters now`);
    if (!s.participation.some((a) => (MODEL_ACTIONS as readonly string[]).includes(a)))
      p.push(`${s.id}: the child must act on the model, not only choose, predict or explain`);
    const c = s.curriculum;
    if (/CAPS|ATP|DBE/.test(c.source) && !c.page)
      p.push(`${s.id}: a CAPS or ATP placement needs a page`);
    if (!/CAPS|ATP|DBE/.test(c.source) && c.source !== "Wraggies default")
      p.push(`${s.id}: curriculum source must be CAPS, ATP, DBE or "Wraggies default"`);

    // A genuinely different alternative: another model, or another reasoning (framework 6.2 step 5).
    for (const alt of s.alternatives) {
      const a = byId.get(alt.to);
      if (!a) {
        p.push(`${s.id}: unknown alternative ${alt.to}`);
        continue;
      }
      if (a.id === s.id) p.push(`${s.id}: an alternative cannot be itself`);
      if (!a.targets.some((t) => s.targets.includes(t)))
        p.push(`${s.id}: alternative ${a.id} teaches a different difficulty`);
      if (a.representation.model === s.representation.model && a.reasoning === s.reasoning)
        p.push(`${s.id}: alternative ${a.id} uses the same model and reasoning: not a new way`);
    }
    if (s.stepBack) {
      const m = manifestations.get(s.targets[0]);
      const pre = new Set((m?.prerequisites ?? []).map((x) => x.id));
      if (!pre.has(s.stepBack.manifestation))
        p.push(`${s.id}: step back to ${s.stepBack.manifestation} is not an r2 prerequisite`);
      const back = byId.get(s.stepBack.strategy);
      if (!back) p.push(`${s.id}: unknown step-back strategy ${s.stepBack.strategy}`);
      else if (!back.targets.includes(s.stepBack.manifestation))
        p.push(`${s.id}: step-back strategy ${back.id} does not teach ${s.stepBack.manifestation}`);
    }

    const { basis, citations, experimentPlan } = s.evidence;
    if (basis === "research-supported" && citations.length === 0)
      p.push(`${s.id}: research-supported needs a citation`);
    if (
      basis === "curriculum-guided" &&
      !citations.some((c) => /CAPS|ATP|DBE/.test(c.reference) && c.page)
    )
      p.push(`${s.id}: curriculum-guided needs a CAPS, ATP or DBE citation with a page`);
    if (basis === "experimental" && !experimentPlan)
      p.push(`${s.id}: experimental needs an experiment plan`);
  }

  // Every difficulty, in every grade a strategy claims for it, has at least two genuinely
  // different ways: a child in that grade is never left with only one.
  const claims = new Set(
    lib.strategies.flatMap((s) => s.targets.flatMap((t) => s.grades.map((g) => `${t}|${g}`))),
  );
  for (const claim of claims) {
    const [t, g] = claim.split("|");
    const ways = lib.strategies.filter(
      (s) => s.targets.includes(t) && s.grades.includes(Number(g)),
    );
    const kinds = new Set(ways.map((s) => `${s.representation.model}|${s.reasoning}`));
    if (kinds.size < 2)
      p.push(`${t} in Grade ${g}: needs at least two genuinely different strategies`);
  }
  return p;
}
