// G5.1 (founder, 21 December 2026): the child's chosen mascot is their personal teacher, using
// the six approved G3 poses. A pose belongs to an authored teaching frame. It is never worked
// out from the child's answers, a timer or whether the child is right. The player only shows
// the pose written here for a scene, or the fixed pose of one of the lesson's own response
// frames below. During the later questions (on your own) there is NO pose at all: the player
// shows the teacher's neutral portrait, so no expression, gesture, highlight or sound can hint
// at an answer.
//
// Rules (checked by checkPoses, used by review/teaching/d1-build.cjs):
//   - every lesson scene has one of the six poses;
//   - the first scene welcomes, and only the first;
//   - "finish" celebrates, after the child has finished, never with an answer still to give;
//   - a question scene ("ask") shows "thinking": the teacher waits, and points at nothing,
//     because pointing could steer the child towards one picture;
//   - a doing scene (make tens, touch and count, and since G5.1A tap to count, tap the digits,
//     build the number) shows "pointing" or "encouraging"; the first scene still welcomes;
//   - any other scene shows "explaining", or "pointing" when the picture is doing something to
//     look at (it counts, moves or lights up part of the picture);
//   - later questions have no pose.
const POSES = ["welcoming", "pointing", "thinking", "explaining", "encouraging", "celebrating"];

/** The lesson's own response frames and their fixed poses. "right" follows the child's right
 * answer during teaching (never in the later questions); "help" is the simpler picture after a
 * first wrong answer; "reveal" explains why after a second. */
const DOING = ["makeTens", "tapEach", "tapCount", "tapDigits", "build"];

const RESPONSE_POSES = { right: "celebrating", help: "encouraging", reveal: "explaining" };

const active = (m) => Boolean(m && (m.count || m.anim || m.light));

function checkPoses(lesson) {
  const problems = [];
  lesson.scenes.forEach((s, n) => {
    const where = `${lesson.lessonId} ${s.id}`;
    const p = s.pose;
    const kind = s.do.kind;
    if (!POSES.includes(p)) return problems.push(`${where}: pose must be one of ${POSES.join(", ")}`);
    if (n === 0 && p !== "welcoming") problems.push(`${where}: the first scene welcomes`);
    if (n > 0 && p === "welcoming") problems.push(`${where}: only the first scene welcomes`);
    if (kind === "finish" && p !== "celebrating") problems.push(`${where}: the finish celebrates`);
    if (kind !== "finish" && p === "celebrating") problems.push(`${where}: celebrating only at the finish or after a right answer`);
    if (kind === "ask" && p !== "thinking") problems.push(`${where}: a question shows thinking, never a gesture towards an answer`);
    if (kind !== "ask" && p === "thinking") problems.push(`${where}: thinking is for questions`);
    if (n > 0 && DOING.includes(kind) && !["pointing", "encouraging"].includes(p))
      problems.push(`${where}: a doing scene points or encourages`);
    if (kind === "next" && n > 0 && !["explaining", "pointing"].includes(p))
      problems.push(`${where}: a teaching scene explains or points`);
    if (kind === "next" && p === "pointing" && !active(s.show))
      problems.push(`${where}: pointing needs something in the picture to look at`);
  });
  for (const t of lesson.tasks ?? []) if ("pose" in t) problems.push(`${lesson.lessonId} ${t.id}: later questions have no pose`);
  return problems;
}

module.exports = { POSES, RESPONSE_POSES, checkPoses };
