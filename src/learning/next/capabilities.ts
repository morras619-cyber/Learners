/**
 * NEXT ENGINE: what has been integrated, and what must stay OFF (founder, 10 December 2026).
 *
 * "Integration does not mean replacing the existing system or changing what children and parents
 * currently see." A capability is switched on only once it meets its acceptance criteria, and
 * only by a founder decision recorded here. This list is the one place that says so; a test
 * checks that nothing is switched on.
 *
 *   - "shadow only": in the app, runs only in the shadow comparison (NEXT_ENGINE_SHADOW: on in
 *     development, test and preview since the founder's decision of 10 December 2026, refused in
 *     production). Its results are never stored and change no conclusion; they appear only in the
 *     labelled "Test view" on the parent learning page, for testing with made-up data.
 *   - "simulation only": built and tested in the simulation; not moved into the app yet.
 *   - "off, no switch": must stay inactive; there is deliberately no setting that turns it on.
 */
import type { AppConfig } from "@/lib/config";

export type CapabilityState = "shadow only" | "simulation only" | "off, no switch";

export type Capability = {
  name: string;
  state: CapabilityState;
  where: string;
  /** What must be true before a founder decision could switch it on. */
  acceptance: string;
};

export const CAPABILITIES: readonly Capability[] = [
  {
    name: "pattern reader",
    state: "shadow only",
    where: "src/learning/next/patterns.ts",
    acceptance:
      "In the shadow comparison on made-up and then consented pilot data, its suggested step fits the child's true difficulty at least as often as the Learning Brain's step, and it never calls a pattern a confirmed reason.",
  },
  {
    name: "question-quality check",
    state: "shadow only",
    where: "src/diagnosis/quality.ts",
    acceptance:
      "A teacher has checked the ratings on a sample of questions, and the other mix-ups' answers have been worked out for the app's question kinds. Used only to review questions before they enter the bank, never to weigh a child's answers.",
  },
  {
    name: "improvement tracking (improvement, independent understanding, retention)",
    state: "shadow only",
    where: "src/learning/next/outcomes.ts",
    acceptance:
      "Each 'shown' conclusion is wrong at most 1 time in 20 on the simulation's hidden sets and in a teacher-reviewed pilot, and is only given for a mix-up the diagnosis concluded likely.",
  },
  {
    name: "four learning outcomes (understanding, independent ability, application, retention)",
    state: "shadow only",
    where: "src/learning/next/outcomes.ts",
    acceptance:
      "In the shadow comparison they never contradict the Learning Brain's levels without a reason a teacher accepts, and a teacher has agreed which question kinds count for each outcome.",
  },
  {
    name: "diagnostic follow-up questions and conclusion history",
    state: "simulation only",
    where: "the simulation's dx3 folder (run3.ts, adaptive.ts)",
    acceptance:
      "The confirmation questions are teacher-reviewed and in the app's question formats; detection and false conclusions meet the agreed targets on a new hidden set; a schema for the history is approved (a database change, not made).",
  },
  {
    name: "new evidence weighting (tap weighting, weighed opening)",
    state: "off, no switch",
    where: "(rejected; simulation only)",
    acceptance:
      "Rejected by the founder (10 December 2026). Only a new investigation that passes independent testing could reopen it.",
  },
  {
    name: "automatic mix-up claims",
    state: "off, no switch",
    where: "-",
    acceptance:
      "Not before teacher review of the questions and validation with real, consented pilot data.",
  },
  {
    name: "parent-facing diagnostic reports from the next engine",
    state: "off, no switch",
    where: "-",
    acceptance: "Not before validation, parent-experience review and a founder decision.",
  },
  {
    name: "automatic mastery or improvement claims",
    state: "off, no switch",
    where: "-",
    acceptance:
      "Not on insufficient evidence; not before the improvement tracking meets its own criteria and the founder decides.",
  },
];

/** May this capability run now? Only "shadow only" ones, and only with the shadow switch on. */
export function mayRun(name: string, config: Pick<AppConfig, "nextEngineShadow">): boolean {
  const c = CAPABILITIES.find((x) => x.name === name);
  return !!c && c.state === "shadow only" && config.nextEngineShadow;
}
