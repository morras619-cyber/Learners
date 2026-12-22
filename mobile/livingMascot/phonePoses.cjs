// A1.15 (founder, 22 December 2026): which of Astra's approved poses the teacher takes on the
// phone app's teaching screens. Pure presentation, fixed by the screen the server sent, never
// by guessing about the child:
//   - A lesson (one step at a time): the first step welcomes, the steps between explain, the
//     last step cheers (it showed the "excited" portrait before). A one-step lesson welcomes.
//   - After an answer in a guided part of a teaching sitting: the server's marking chose the
//     screen ("That's right!" or "Here's how it works"); the teacher cheers or explains, as the
//     "excited" and "neutral" portraits did before. Only in the guided modes listed here; any
//     other mode (on your own, memory checks, the check after a lesson, no mode, a mode added
//     later) keeps the teacher still, as before.
const GUIDED = new Set(["example", "hint", "try-first", "extra"]);

function lessonPose(index, count) {
  if (index <= 0) return "welcoming";
  if (index >= count - 1) return "celebrating";
  return "explaining";
}

/** The pose after an answer, or null when the teacher must stay still. */
function resultPose({ journey, mode, right }) {
  if (!journey || !GUIDED.has(mode)) return null;
  return right ? "celebrating" : "explaining";
}

module.exports = { lessonPose, resultPose, GUIDED };
