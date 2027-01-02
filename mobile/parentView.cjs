/**
 * The parent area on the phone (LE8.01, LE8.33): checks every reply before it is shown, and works
 * out only what a screen shows (which words, which columns, how many per row). What a child can do
 * is decided on the server, by the same code as the website (src/lib/mobile-parent.ts). A
 * malformed reply throws "invalid_response".
 */
const { dayWords } = require("./planView.cjs");

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const GROUPS = ["alone", "learning", "needs", "unknown"];
/** Each group reads without colour, as on the website (ProgressParts.tsx). */
const SIGN = { alone: "✓", learning: "•••", needs: "✎", unknown: "?" };
const LEVELS = ["not_enough_evidence", "getting_it", "can_do_alone", "remembers_it"];
const YOU = ["asked", "check_answers", "try_together", "chat", "nothing"];
const NEXT = ["offer", "none", "off", "unavailable"];
const PERIODS = ["all", "month", "week"];

const bad = () => {
  throw Error("invalid_response");
};
const text = (v) => typeof v === "string" && v.length > 0;
const whole = (v) => Number.isInteger(v) && v >= 0;
const day = (v) => typeof v === "string" && DAY.test(v);
const must = (ok) => (ok ? undefined : bad());
const each = (v, ok) => must(Array.isArray(v) && v.every(ok));
const count = (c) => whole(c?.right) && whole(c.of) && c.right <= c.of;
/** A topic in the website's own words; an older server sends none. */
const saysOk = (y) =>
  text(y?.label) &&
  (y.means === null || text(y.means)) &&
  Array.isArray(y.lines) &&
  y.lines.every((l) => text(l?.title) && text(l.text)) &&
  text(y.moreTitle) &&
  Array.isArray(y.more) &&
  y.more.every(text);
/** `kinds`: lines about what the answers can show, some behind a fold; an older server sends none. */
const kindsOk = (k) => [k?.shown, k?.folded].every((x) => Array.isArray(x) && x.every(text));
const tally = (t) =>
  count(t?.own) &&
  count(t.helped) &&
  (t.kinds === undefined || kindsOk(t.kinds));
const you = (y) =>
  YOU.includes(y?.kind) &&
  (!["asked", "try_together"].includes(y.kind) || text(y.title)) &&
  (y.kind !== "check_answers" || whole(y.count)) &&
  (y.status === undefined || typeof y.status === "string");
/** The bars and names of a week or month, in the website's words; an older server sends none. */
const storyOk = (x) =>
  x === undefined ||
  x === null ||
  (Array.isArray(x.bars) &&
    x.bars.every((b) => text(b?.label) && text(b.says) && whole(b.alone) && whole(b.helped)) &&
    text(x.key?.alone) &&
    text(x.key.helped) &&
    Array.isArray(x.named) &&
    x.named.every(
      (n) =>
        ["well", "help"].includes(n?.id) &&
        text(n.heading) &&
        Array.isArray(n.items) &&
        n.items.every((i) => text(i?.title) && text(i.say)),
    ));
const answerOk = (a) =>
  a === undefined ||
  ((a.main === null || text(a.main)) && Array.isArray(a.more) && a.more.every(text));
/** More requests after the first one: only real ones. */
const alsoOk = (y) => you(y) && asksParent(y);
const dayOrNone = (v) => v === null || day(v);
const next = (n) => NEXT.includes(n?.kind) && (n.kind !== "offer" || text(n.title));
const childOk = (c) => text(c?.id) && text(c.nickname);
const card = (c) =>
  text(c?.eventId) && text(c.title) && day(c.day) && whole(c.ready) && Array.isArray(c.topics);
const event = (e) => text(e?.id) && day(e.day) && text(e.kind) && text(e.title) && childOk(e.child);
const gain = (x) => text(x?.title) && day(x.day) && LEVELS.includes(x.level) && dayOrNone(x.aloneOn);
const lesson = (l) =>
  text(l?.title) && day(l.day) && count(l.before) && count(l.after) && text(l.verdict) && typeof l.mixed === "boolean";
const journey = (j) => text(j?.title) && text(j.label) && typeof j.status === "string";

/** Why some numbers are lower than before; none from an older server. */
const changedOk = (x) => x === undefined || x === null || (text(x.title) && text(x.text));

function homeView(d) {
  must(d?.version === 1 && day(d.today) && changedOk(d.changed));
  each(
    d.children,
    (c) =>
      childOk(c) &&
      whole(c.grade) &&
      (c.lastActive === null || day(c.lastActive?.day)) &&
      (c.learning === null ||
        (you(c.learning?.youCan) &&
          Array.isArray(c.learning.groups) &&
          c.learning.groups.every((g) => GROUPS.includes(g?.group) && whole(g.count)) &&
          Array.isArray(c.learning.alsoAsked) &&
          c.learning.alsoAsked.every(alsoOk) &&
          storyOk(c.learning.story) &&
          answerOk(c.learning.answer))),
  );
  each(d.coming, card);
  each(d.reminders, event);
  return d;
}
function progressView(d) {
  must(d?.version === 1 && day(d.today) && childOk(d.child) && PERIODS.includes(d.filter?.period));
  each(d.family, childOk);
  each(d.choices, (s) => text(s?.code) && text(s.name));
  each(
    d.tests,
    (t) =>
      text(t?.id) &&
      day(t.day) &&
      whole(t.marks) &&
      whole(t.waiting) &&
      whole(t.metBefore) &&
      t.of > 0 &&
      t.marks <= t.of,
  );
  each(d.improved, gain);
  each(
    d.subjects,
    (s) =>
      text(s?.code) &&
      text(s.name) &&
      Array.isArray(s.items) &&
      s.items.every(
        (x) =>
          text(x?.id) &&
          GROUPS.includes(x.group) &&
          tally(x.answers) &&
          typeof x.steps === "boolean" &&
          dayOrNone(x.slippedSince) &&
          dayOrNone(x.notYetLater) &&
          (x.says === undefined || saysOk(x.says)),
      ),
  );
  each(d.coming, card);
  each(d.lessons, lesson);
  each(d.journeys, journey);
  must(tally(d.answers) && next(d.next) && you(d.youCan));
  must(storyOk(d.story) && answerOk(d.answer));
  must(changedOk(d.changed));
  must(typeof d.practised === "boolean" && typeof d.aloneBefore === "boolean");
  each(d.alsoAsked, alsoOk);
  return d;
}
function periodView(d) {
  must(d?.version === 1 && childOk(d.child) && ["week", "month"].includes(d.kind));
  must(day(d.from) && day(d.to) && [d.before, d.after].every((x) => x === null || day(x)));
  must([d.sessions, d.minutes, d.games, d.tests, d.taught].every(whole) && tally(d.answers));
  each(d.topics, (t) => text(t?.id) && text(t.title));
  each(d.improved, gain);
  each(d.lessons, lesson);
  each(d.journeys, journey);
  must(storyOk(d.story));
  must((d.next === null || next(d.next)) && (d.youCan === null || you(d.youCan)));
  each(d.alsoAsked, alsoOk);
  return d;
}
function lessonsView(d) {
  must(d?.version === 1 && childOk(d.child));
  each(d.lessons, (b) => text(b?.about) && typeof b.mixUp === "boolean" && text(b.label) && Array.isArray(b.timeline));
  return d;
}
function testsView(d) {
  must(d?.version === 1 && childOk(d.child) && day(d.today));
  each(d.tests, (t) => text(t?.id) && day(t.day) && whole(t.marks) && whole(t.waiting));
  return d;
}
function testView(d) {
  must(d?.version === 1 && childOk(d.child) && text(d.id) && day(d.day));
  must(whole(d.marks) && whole(d.of) && typeof d.completed === "boolean");
  each(d.perTopic, (t) => text(t?.id) && whole(t.marks) && whole(t.of));
  each(d.answers, (a) => whole(a?.index) && typeof a.prompt === "string" && text(a.markedBy));
  return d;
}
function readyView(d) {
  must(d?.version === 1 && day(d.today) && childOk(d.child) && day(d.event?.day));
  must(d.card === null || (card(d.card) && typeof d.card.sentence === "string"));
  // An older server sends no short answer; one that is there is whole.
  const brief = d.card?.brief;
  must(!brief || (text(brief.scope) && Array.isArray(brief.lines) && brief.lines.every((x) => text(x?.title) && text(x.text))));
  if (d.help) each(d.help.questions, (q) => text(q?.question) && text(q.answer));
  return d;
}
function calendarView(d) {
  must(d?.version === 1 && day(d.today) && [4, 12].includes(d.weeks));
  each(d.children, childOk);
  each(d.items, event);
  each(d.reminders, event);
  return d;
}
const CHECKS = {
  home: homeView,
  progress: progressView,
  week: periodView,
  month: periodView,
  lessons: lessonsView,
  tests: testsView,
  test: testView,
  ready: readyView,
  calendar: calendarView,
};

// ─── Days, written out here: not every phone has Afrikaans dates built in ───

const MONTHS = [
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"],
  ["Jan.", "Feb.", "Mrt.", "Apr.", "Mei", "Jun.", "Jul.", "Aug.", "Sep.", "Okt.", "Nov.", "Des."],
];
const dayNumber = (d) => Date.parse(d + "T00:00:00Z") / 86400000;
/** "4 Mar" */
const shortDay = (d, lang) => `${Number(d.slice(8))} ${MONTHS[lang][Number(d.slice(5, 7)) - 1]}`;
/** "Today", "Yesterday", else "4 Mar" */
function recentDay(d, today, w, lang) {
  const ago = dayNumber(today) - dayNumber(d);
  return ago === 0 ? w.parent.today : ago === 1 ? w.parent.yesterday : shortDay(d, lang);
}
/** "Today", "Tomorrow", "In 3 days" */
function comingDay(d, today, w) {
  const n = dayNumber(d) - dayNumber(today);
  return n === 0 ? w.parent.today : n === 1 ? w.parent.tomorrow : w.parent.inDays(n);
}

// ─── The sentences (as nextText and youText in the website's progress-words.ts) ───

function nextText(n, nickname, w, lang) {
  const p = w.progress;
  if (n.kind === "offer") {
    const says =
      n.purpose === "diagnose" && n.allAlone
        ? p.checkUp(n.title)
        : p.offer[n.purpose](nickname, n.title, n.testDay ? shortDay(n.testDay, lang) : null);
    return `${says} ${p.choice(nickname)}`;
  }
  if (n.kind === "none") return (p.none[n.situation] ?? p.noneOther)(nickname);
  return n.kind === "off" ? p.off(nickname) : p.unavailable;
}
function youText(y, nickname, w) {
  const p = w.progress.you;
  if (y.kind === "asked") return (y.teacher ? p.askedTeacher : p.asked)(nickname, y.title);
  if (y.kind === "check_answers") return p.check(nickname, y.count);
  if (y.kind === "try_together") return y.tried ? p.tried(nickname, y.title) : p.together(nickname, y.title, y.needs);
  return y.kind === "chat" ? p.chat(nickname) : p.nothing;
}
/** Only these two ask something of the parent; everything else is optional. */
const asksParent = (y) => y?.kind === "asked" || y?.kind === "check_answers";
/** Where "What you can do" leads, or null when it asks nothing. */
function youLink(y, childId, w) {
  if (y.kind === "asked")
    return { text: w.progress.you.askedLink, to: "lessons", params: { childId } };
  if (y.kind === "check_answers")
    return { text: w.own.seeAnswers, to: "tests", params: { childId } };
  return null;
}

/** Under a child's name on the family home: one calm line, or every request. */
const childLines = (c, w) =>
  c.learning
    ? [
        // What was done today, where the plain answer above does not say it already.
        ...(text(c.learning.activity) && !c.learning.answer ? [c.learning.activity] : []),
        ...[c.learning.youCan, ...c.learning.alsoAsked].map((y) => youText(y, c.nickname, w)),
      ]
    : [w.progress.unavailable];
/** The child's one small bar there: how many topics stand where. Null when nothing is known. */
function childBar(c, w) {
  const parts = (c.learning?.groups ?? []).filter((g) => g.count > 0);
  const total = parts.reduce((n, g) => n + g.count, 0);
  return total === 0
    ? null
    : {
        name: `${total} ${w.progress.counted}`,
        parts,
        inWords: parts.map((g) => `${w.progress.group[g.group]}: ${g.count}`).join(" · "),
      };
}

/** The plain answer in lines; an older server sends none. */
const answerLines = (a) => (a ? [a.main, ...(a.facts ?? []), ...a.more].filter(Boolean) : []);
/** On a card between other children: the answer, and one fact while little is known yet. */
const shortAnswer = (a) =>
  a ? [...answerLines({ ...a, facts: [], more: a.main ? [] : a.more }).slice(0, 1), ...(a.facts ?? []).slice(0, 1)] : [];
/** On a child's card: one thing that went well and one that needed help. */
const namedLines = (story) =>
  (story?.named ?? []).map((n) => ({
    id: n.id,
    judged: n.judged,
    heading: n.heading,
    text: n.judged ? n.items[0].title : `${n.items[0].title} (${n.items[0].say})`,
  }));
/** What it names with a status of its own ("can do this alone", "needs more teaching"). */
const judgedTitles = (story) =>
  (story?.named ?? []).filter((n) => n.judged).flatMap((n) => n.items.map((i) => i.title));
/** A whole story in words, for a screen reader. */
const storyText = (x) => [
  ...(x.questions ? [`${x.title ? `${x.title}: ` : ""}${x.questions}`] : [x.none]),
  ...x.bars.filter((b) => b.alone + b.helped > 0).map((b) => b.says),
];

// ─── The pictures (as ProgressOverview.tsx) ───

/** A few questions never fill the picture: the tallest bar stands for at least this many. */
const LEAST = 10;
/** Each bar's two parts, as shares of the tallest: alone below, with help on top. */
const storyBars = (x) => {
  const most = Math.max(LEAST, ...x.bars.map((b) => b.alone + b.helped));
  return x.bars.map((b) => ({ ...b, all: b.alone + b.helped, a: b.alone / most, h: b.helped / most }));
};

const TESTS = 5;
const NAMED = 3;

/**
 * The finished practice tests as separate columns, for the subject tested last. Never joined,
 * averaged or compared. A test with answers still to check has no final mark, so it is only
 * counted. `hidden`: there are more than fit. `others`: the names of the other tested subjects.
 */
function testResults(tests) {
  const final = tests.filter((t) => t.waiting === 0);
  const shown = final.filter((t) => t.subject === final.at(-1).subject).slice(-TESTS);
  return {
    name: shown[0]?.subjectName ?? null,
    shown,
    met: shown.reduce((n, t) => n + t.metBefore, 0),
    byParent: shown.some((t) => t.byParent > 0),
    waiting: tests.length - final.length,
    others: [...new Set(tests.map((t) => t.subjectName))].filter((x) => x !== shown[0]?.subjectName),
    hidden: final.length > shown.length,
  };
}
/** Marks from checked answers only; "No marks yet" while every answer waits for the parent. */
const checkedMarks = (marks, x, w) =>
  x.of === 0 && x.waiting > 0 ? w.own.noneChecked : marks(x.marks, x.of);
/** What stands under the columns, in one line. */
const testNotes = (r, w) =>
  [
    r.shown.length > 1 && w.overview.different,
    r.met > 0 && w.overview.met(r.met),
    r.byParent && w.overview.byParent,
    r.waiting > 0 && w.overview.waiting(r.waiting),
    r.shown.length > 0 && r.others.length > 0 && w.overview.alsoTested(r.others.join(", ")),
  ]
    .filter(Boolean)
    .join(" ");

/** One skill on its three steps: which are seen, each with its own day (none when not known). */
const stepsOf = (x) => {
  const later = x.level === "remembers_it";
  return [
    { id: "before", seen: false, day: null },
    { id: "now", seen: true, day: x.aloneOn },
    { id: "later", seen: later, day: later ? x.day : null },
  ];
};
/** The same steps in words. */
function stepsText(x, nickname, w, lang) {
  const say = (day, level) => w.progress.improved(nickname, x.title, shortDay(day, lang), level);
  const later = x.level === "remembers_it" && x.aloneOn;
  return `${later ? `${say(x.aloneOn, "can_do_alone")} ` : ""}${say(x.day, x.level)}`;
}

/**
 * "What we have seen": skills now shown alone, what went back or was not all right later (never
 * cut short), or the answers of a child not followed step by step. `empty`: heading and note when
 * there is nothing to list. A child who can do a skill alone never reads "no skill shown alone
 * yet", whatever the filter: `aloneBefore` comes from everything so far.
 */
function seen(d, w, lang) {
  const o = w.overview;
  const items = d.subjects.flatMap((s) => s.items);
  const steps = items.some((x) => x.steps);
  const answered = d.answers.own.of + d.answers.helped.of > 0 || !!d.answers.note;
  // A child taught step by step in another skill never reads that only fractions are (LE9.19).
  const taught = d.journeys.length > 0 || d.moreJourneys;
  const shown = d.improved.slice(0, NAMED);
  const again = items.flatMap((x) => [
    ...(x.slippedSince ? [o.slipped(x.title, shortDay(x.slippedSince, lang))] : []),
    ...(x.notYetLater ? [o.againSays(x.title, shortDay(x.notYetLater, lang))] : []),
  ]);
  const { subject, period } = d.filter;
  const none = subject || period !== "all" ? w.filter.improvedNone : w.progress.improvedNone;
  const empty = !steps
    ? [o.noChange, none]
    : d.aloneBefore
      ? [o.noneNew, period === "all" ? o.noneNewNote : o.noneNewPeriod]
      : [o.noneAlone, o.noneAloneNote];
  return {
    about: steps ? o.stepsFor : answered && !taught ? o.noSteps : null,
    shown,
    more: d.improved.length - shown.length,
    again,
    answers: !steps && answered,
    empty: shown.length + again.length === 0 && (steps || !answered) ? empty : null,
    overTime: d.subjects.length > 0 || d.tests.length > 0,
  };
}
/** What stands where there is no topic to show. */
function nothingText(d, w) {
  const n = d.child.nickname;
  if (d.subjects.length > 0 || (!d.practised && d.choices.length > 0)) return w.progress.noItems;
  return d.practised ? w.filter.nothing(n) : w.progress.nothingYet(n);
}

/** Every request, the first one first; one link after the last of the same kind. */
const asks = (d, w) =>
  [d.youCan, ...d.alsoAsked].map((y, i, all) => ({
    text: youText(y, d.child.nickname, w),
    status: y.kind === "asked" && y.status ? y.status : null,
    link: all[i + 1]?.kind === y.kind ? null : youLink(y, d.child.id, w),
  }));

const split = (items) =>
  GROUPS.map((group) => ({ group, items: items.filter((x) => x.group === group) })).filter(
    (g) => g.items.length > 0,
  );
/**
 * Each practised topic counted once: a bar per subject, then each group with a few names. `named`:
 * titles the screen names already with their status; their group is then only counted.
 */
function statusNow(subjects, named = []) {
  const withItems = subjects.filter((s) => s.items.length > 0);
  const items = withItems.flatMap((s) => s.items);
  return {
    total: items.length,
    skills: items.some((x) => x.steps),
    bars: withItems.map((s) => ({
      code: s.code,
      name: s.name,
      practised: s.practised,
      parts: split(s.items).map((g) => ({ group: g.group, count: g.items.length })),
    })),
    groups: split(items).map((g) => {
      const unknown = g.group === "unknown";
      const said = g.items.filter((x) => named.includes(x.title)).length;
      const names = unknown || said ? [] : g.items.slice(0, NAMED).map((x) => x.title);
      return {
        group: g.group,
        count: g.items.length,
        names,
        // One tap away: what is named neither here nor above.
        more: unknown ? 0 : g.items.length - Math.max(said, names.length),
      };
    }),
  };
}

/** Answers alone and with help, on one scale: the parts of each bar, as shares of the longest. */
function answerBars(t) {
  const most = Math.max(t.own.of, t.helped.of, 1);
  return [
    { id: "own", ...t.own },
    { id: "helped", ...t.helped },
  ].map((c) => ({
    id: c.id,
    right: c.right,
    of: c.of,
    full: c.right / most,
    empty: (c.of - c.right) / most,
    rest: (most - c.of) / most,
  }));
}

/** The first topic of a coming test that is not ready, with its own word (as still-to-do.ts). */
function readyLine(c, w) {
  // Without a topic: what is planned, once the parent said something of the test (#176).
  if (c.topics.length === 0) return (c.about?.length > 0 && c.sentence) || w.parent.ready.noTopics;
  const first = c.topics.find((t) => t.readiness !== "ready");
  return first ? `${first.title}: ${w.parent.ready.words[first.readiness]}` : null;
}
/** The teacher is asked about this very skill, so nothing is announced on it. */
const showsNext = (d) => !!d.next && !d.next.withTeacher;

/** The second line of a calendar entry (as EventLine.tsx). */
function eventLine(e, w) {
  const isTest = e.kind === "test" || e.kind === "exam";
  const c = w.parent.calendar;
  return [
    e.child.nickname,
    [e.startTime, e.endTime].filter(Boolean).join(" - "),
    w.parent.kinds[e.kind],
    e.subjectName,
    e.topics > 0 ? c.topicsChosen(e.topics, true) : isTest && !e.hasWorks && c.topicsUnknown,
    e.weekly && c.everyWeek,
  ]
    .filter(Boolean)
    .join(" · ");
}
/** The calendar's entries under their days, in the order the server sent them. */
const byDay = (items) =>
  [...new Set(items.map((i) => i.day))].map((d) => ({
    day: d,
    items: items.filter((i) => i.day === d),
  }));

/** Anything done at all in a week or month? (as WeekView.tsx) */
const didSomething = (d) =>
  [d.sessions, d.games, d.tests, d.taught, d.answers.own.of, d.answers.helped.of].some(
    (n) => n > 0,
  );

/** One column on a phone or with large text, two on a tablet or a phone on its side. */
function parentLayout(width, fontScale = 1) {
  const wide = width >= 700 && fontScale <= 1.3;
  return { wide, padding: width >= 600 ? 24 : 14, maxWidth: wide ? 1100 : 680 };
}

module.exports = {
  CHECKS,
  GROUPS,
  SIGN,
  PERIODS,
  dayWords,
  shortDay,
  recentDay,
  comingDay,
  nextText,
  youText,
  asksParent,
  youLink,
  childLines,
  answerLines,
  shortAnswer,
  namedLines,
  judgedTitles,
  storyText,
  storyBars,
  childBar,
  testResults,
  testNotes,
  checkedMarks,
  stepsOf,
  stepsText,
  seen,
  nothingText,
  asks,
  statusNow,
  answerBars,
  readyLine,
  showsNext,
  eventLine,
  byDay,
  didSomething,
  parentLayout,
};
