import type { StepTone } from "./Teaching";

/**
 * FD-0077: an "on my own" question that gave a hint or help now shows "with help", so the
 * screen never calls a supported answer independent. Looks only: what is recorded (hintShown,
 * the help steps) is decided on the server, as before.
 */
export function showsSupported(
  tone: StepTone | undefined,
  given: { hint: boolean; help: boolean; helpEnded: boolean },
): boolean {
  return tone === "alone" && (given.hint || given.help || given.helpEnded);
}
