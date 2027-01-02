// G5.1A (founder, 21 December 2026): the one door through which the teacher's approved motion
// assets (Astra's living mascot animations, in preparation) can reach the teaching scene.
//
// Astra owns the motion assets, their quality, celebration effects and visual polish. This
// module draws nothing and makes no animation of its own. It only decides WHICH approved asset,
// if any, may play for an authorised presentation event, and otherwise falls back to the six
// approved still poses (or the neutral portrait).
//
// Rules:
//   - An event is one of the six approved poses or "neutral". The player raises it only from an
//     authored teaching frame (teacherPose in g5-pictures.cjs), never from a timer, a guess about
//     the child or whether an answer is right.
//   - An asset plays only if it is in the registry, marked approved, made for this teacher and
//     this event, and is a file in the build (never fetched from another site).
//   - Reduced motion: no asset plays; the still pose is shown.
//   - On your own (the later questions, independent assessment): the event is ALWAYS "neutral",
//     whatever the player asks for, for the whole sitting, and an asset plays only if it is also
//     marked assessmentSafe (it looks and sounds the same whatever the child does). So no
//     animation, expression, gesture or sound can hint at an answer.
// The registry is empty until Astra hands over approved assets and the founder approves them.
const EVENTS = ["welcoming", "pointing", "thinking", "explaining", "encouraging", "celebrating", "neutral"];

/** Approved motion assets: { teacher, event, source, approved, assessmentSafe? }. `source` is a
 * bundled file (a require() in the player), never a web address. Empty until approval. */
const REGISTRY = [];

/** The event for a teacher pose (null pose: neutral). */
const eventFor = (pose) => (pose && EVENTS.includes(pose) ? pose : "neutral");

/**
 * What the teacher shows: { event, asset }. `asset` is null when the still pose (or neutral
 * portrait) is to be shown. `pose` is the authored pose, `mode` "lesson" or "later".
 */
function resolve({ pose, mode, teacher, reducedMotion, registry = REGISTRY }) {
  const later = mode === "later";
  const event = later ? "neutral" : eventFor(pose);
  if (reducedMotion) return { event, asset: null };
  const asset =
    registry.find(
      (a) =>
        a &&
        a.approved === true &&
        a.teacher === teacher &&
        a.event === event &&
        EVENTS.includes(a.event) &&
        a.source != null &&
        typeof a.source !== "string" &&
        (!later || a.assessmentSafe === true),
    ) ?? null;
  return { event, asset };
}

module.exports = { EVENTS, REGISTRY, eventFor, resolve };
