// A1 (founder, 21 December 2026): the one mapping from a teaching screen's AUTHORED frame to a
// cue for Astra's A1.12 living mascot controller (controller.js). Shared by every educational
// host (D1 first; D2 and later teaching activities once D1 is approved). Pure: no timers, no
// drawing, no knowledge of answers.
//
// Rules (A1.12 README and the A1 brief):
//   - A cue comes only from an authored frame: the scene's own pose, or the lesson's fixed pose
//     for a response frame (right, help, reveal). Never from a timer, a tap, a guess about the
//     child or a choice of feedback made here. The Brain and marking stay the authorities.
//   - Independent assessment (and any mode not listed here): NO cue, so the living layer is
//     never mounted and only the still neutral portrait shows.
//   - A guided prediction (the child predicts before a reveal) gets Astra's own rule: only an
//     explicitly permitted static pointing, explaining or thinking cue with a safe target. The
//     controller enforces it; this mapping never sets visualCue, so a prediction shows the still.
//   - The id changes whenever the authored frame changes (new screen, new response frame, a
//     replay), so the host cancels the old cue and anything it was loading.
const POSES = ["welcoming", "explaining", "pointing", "thinking", "encouraging", "celebrating"];

/** A1.12 mode for an authored teaching phase. Unknown phases: null (nothing moves). */
const PHASE_MODES = { show: "teaching", together: "teaching", try: "guided-practice", prediction: "guided-prediction" };
/** Response frames are authored teaching moments (the lesson's fixed poses). */
const RESPONSE_STATES = new Set(["right", "help", "reveal"]);

const ok = (x) => typeof x === "string" && x.trim().length > 0;

/**
 * The cue for the controller, or null.
 *   host       "lesson" (taught, guided) or "later"/"independent"/anything else (no cue)
 *   phase      the scene's authored phase (show, together, try, prediction)
 *   state      the player's state for the frame (plain, ask, right, help, reveal, thanks...)
 *   pose       the authored pose for this frame (null: neutral portrait)
 *   teacher    the learner's chosen teacher
 *   frame      a stable id for this authored frame
 *   narration  true when this frame's line is being read aloud by the device
 */
function cueFor({ host, phase, state, pose, teacher, frame, narration = false }) {
  if (host !== "lesson") return null;
  if (!ok(teacher) || !ok(frame) || !POSES.includes(pose)) return null;
  if (state === "thanks") return null;
  const mode = RESPONSE_STATES.has(state) ? "teaching" : PHASE_MODES[phase];
  if (!mode) return null;
  return Object.freeze({ id: frame, teacher, pose, mode, authorised: true, narration: narration === true });
}

/** A stable key for a cue (or "none"), for hosts that re-render often. */
const cueKey = (cue) => (cue ? [cue.id, cue.teacher, cue.pose, cue.mode, cue.narration ? 1 : 0].join("|") : "none");

module.exports = { POSES, PHASE_MODES, cueFor, cueKey };
