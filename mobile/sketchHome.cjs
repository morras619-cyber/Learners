// The child's home page as the server sends it (GET /api/mobile/v1/home, src/lib/home-view.ts):
// the same invitation, destinations and words as on the website. This only checks the reply; it
// never decides what to offer.
const { launchOk } = require("./tutorFlow.cjs");
const IDS = ["learn", "exams", "homework", "world", "calendar", "progress"];
/** The app's own page for each destination (the ids of model.cjs). */
const PAGES = {
  learn: "learn",
  exams: "exams",
  homework: "homework",
  world: "world",
  calendar: "plan",
  progress: "club",
};
const text = (v) => typeof v === "string" && v.length > 0 && v.length <= 300;
const WORDS = "homeName logoAlt prototype warning pinned close logOut subjects noSubjects soon".split(
  " ",
);

/** The reply, checked. Anything unexpected is "invalid_response" (never guessed at). `world`:
 *  whether this build of the app holds Wraggies World; without it, that tile says "not yet". */
function homePage(d, world = true) {
  const b = d?.board;
  const w = d?.words;
  const ok =
    d?.version === 1 &&
    [d.greeting, d.grade, d.avatar].every(text) &&
    typeof d.buddyName === "string" &&
    ["young", "middle", "senior"].includes(d.grades) &&
    typeof d.showsDraft === "boolean" &&
    !!b &&
    [b.title, b.line, b.action].every(text) &&
    typeof b.hook === "boolean" &&
    (b.subject === null || (text(b.subject?.code) && text(b.subject?.name))) &&
    text(d.somethingElse?.label) &&
    text(d.somethingElse?.name) &&
    Array.isArray(d.destinations) &&
    d.destinations.length === IDS.length &&
    d.destinations.every(
      (x, i) =>
        x?.id === IDS[i] &&
        text(x.label) &&
        (x.note === null || text(x.note)) &&
        typeof x.ready === "boolean",
    ) &&
    !!w &&
    WORDS.every((k) => text(w[k])) &&
    text(w.later?.world) &&
    text(w.later?.other) &&
    launchOk(d.next);
  if (!ok) throw Error("invalid_response");
  // "none": nothing to suggest now (a rest, a holiday, all done): the button leads to the choices.
  const destinations = d.destinations.map((x) =>
    x.id === "world" && !world ? { ...x, ready: false, note: w.soon } : x,
  );
  return { ...d, destinations, invites: d.next.kind !== "none" };
}

/** What a tapped invitation opens now (POST home), checked. "stay": nothing, the page shows anew. */
function invitationNow(d) {
  const ok =
    d?.version === 1 &&
    (d.go === "stay" ||
      (d.go === "topic" && text(d.topicId) && text(d.subjectCode)) ||
      (d.go === "activity" && launchOk(d.next) && d.next.kind !== "none"));
  if (!ok) throw Error("invalid_response");
  return d;
}

/** Notes to a row: two on a phone, one where big letters would not fit two. */
function columnsFor(width, fontScale = 1, six = false) {
  if (width / fontScale < 240) return 1;
  return width >= 960 ? (six ? 6 : 4) : width >= 600 ? 3 : 2;
}

/** A long word ("Eksamensentrum") gets smaller letters, never a cut or a letter on its own line. */
function labelSize(label, room, size) {
  if (!room) return size;
  const longest = Math.max(...label.split(/[\s-]+/).map((x) => x.length));
  return Math.max(14, Math.min(size, Math.floor(room / (longest * 0.6))));
}

module.exports = { homePage, invitationNow, columnsFor, labelSize, PAGES };
