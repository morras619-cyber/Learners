/**
 * A made-up family for looking at the parent area in a preview build (LE8.01). Nobody here is
 * real, nothing is stored and nothing is sent. The replies have the shape the server's own
 * functions return (src/lib/mobile-parent.ts); tests/parentArea.test.cjs checks every one.
 * Never in a store build: scripts/review/store-bundle-scan.cjs lists this file.
 */
const TODAY = "2027-03-03";
const add = (day, n) =>
  new Date(Date.parse(day + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

const SUBJECTS = {
  MATH: ["Mathematics", "Wiskunde"],
  ENGHL: ["English Home Language", "Engels Huistaal"],
};
// The last part is only for a skill followed step by step (fractions). One line for each thing
// practised: [day, right alone, alone, right with help, with help].
const ITEMS = [
  [
    "m1",
    "MATH",
    ["Whole numbers", "Heelgetalle"],
    "alone",
    [
      ["2027-02-09", 4, 5, 1, 2],
      ["2027-02-23", 5, 5, 0, 0],
      ["2027-03-02", 3, 4, 0, 0],
    ],
  ],
  [
    "m2",
    "MATH",
    ["Equivalent fractions", "Ekwivalente breuke"],
    "alone",
    [
      ["2027-02-16", 3, 3, 2, 3],
      ["2027-02-26", 3, 3, 0, 0],
    ],
    {},
  ],
  [
    "m3",
    "MATH",
    ["Adding fractions", "Breuke optel"],
    "alone",
    [
      ["2027-02-18", 2, 4, 3, 4],
      ["2027-03-02", 3, 3, 0, 0],
    ],
    {},
  ],
  [
    "m8",
    "MATH",
    ["Taking away fractions", "Breuke aftrek"],
    "learning",
    [
      ["2027-02-19", 4, 4, 0, 0],
      ["2027-03-01", 1, 3, 1, 2],
    ],
    { slippedSince: "2027-02-19", notYetLater: "2027-03-01" },
  ],
  [
    "m4",
    "MATH",
    ["Multiplication", "Vermenigvuldiging"],
    "alone",
    [
      ["2027-02-11", 6, 7, 0, 0],
      ["2027-02-25", 5, 6, 0, 0],
    ],
  ],
  [
    "m5",
    "MATH",
    ["Division", "Deling"],
    "learning",
    [
      ["2027-02-24", 3, 6, 2, 3],
      ["2027-03-01", 4, 6, 1, 1],
    ],
  ],
  [
    "m6",
    "MATH",
    ["Decimal fractions", "Desimale breuke"],
    "needs",
    [
      ["2027-02-17", 1, 5, 2, 4],
      ["2027-03-02", 1, 4, 2, 3],
    ],
  ],
  ["m7", "MATH", ["Symmetry", "Simmetrie"], "unknown", [["2027-02-10", 1, 2, 0, 0]]],
  [
    "e1",
    "ENGHL",
    ["Reading comprehension", "Leesbegrip"],
    "alone",
    [
      ["2027-02-12", 5, 6, 0, 0],
      ["2027-02-26", 6, 7, 0, 0],
    ],
  ],
  ["e2", "ENGHL", ["Verbs", "Werkwoorde"], "learning", [["2027-03-01", 3, 6, 1, 2]]],
];
/** Which part goes well and which does not, as the server words it (src/i18n/parent/topic-says.ts). */
const GROUP_SAYS = {
  alone: [["Doing well", "Gaan goed"], ["All of it so far.", "Alles tot dusver."]],
  learning: [["Getting there", "Op pad"], ["Most of this topic.", "Die meeste van hierdie onderwerp."]],
  needs: [["Needs attention", "Het aandag nodig"], ["Comparing decimals.", "Desimale vergelyk."]],
};
const GROUP_LABEL = {
  alone: ["Can do alone", "Kan dit alleen doen"],
  learning: ["Getting there", "Op pad"],
  needs: ["Needs more teaching", "Het nog onderrig nodig"],
  unknown: ["We don't know yet", "Ons weet nog nie"],
};
const TOO_EARLY = ["It is too early to say more.", "Dit is nog te vroeg om meer te sê."];
const EVIDENCE = ["See the evidence", "Sien die bewyse"];
const saysOf = (group, w) => ({
  label: w(GROUP_LABEL[group]),
  means: GROUP_SAYS[group] ? null : w(TOO_EARLY),
  lines: GROUP_SAYS[group] ? [{ title: w(GROUP_SAYS[group][0]), text: w(GROUP_SAYS[group][1]) }] : [],
  moreTitle: w(EVIDENCE),
  more: [],
});
const TESTS = [
  ["t1", "MATH", "2027-02-05", 11, 20, 0],
  ["t2", "MATH", "2027-02-19", 14, 20, 0, 2],
  ["t3", "MATH", "2027-03-01", 13, 20, 0],
  ["t4", "ENGHL", "2027-02-22", 15, 25, 0],
  ["t5", "ENGHL", "2027-03-02", 12, 25, 2],
];
const IMPROVED = [
  ["MATH", ["Adding fractions", "Breuke optel"], "2027-03-02", "can_do_alone", "2027-03-02"],
  ["MATH", ["Equivalent fractions", "Ekwivalente breuke"], "2027-02-26", "remembers_it", "2027-02-16"],
];
const LESSONS = [
  [
    "MATH",
    ["Adding fractions", "Breuke optel"],
    "2027-02-18",
    [1, 4],
    [3, 3],
    "improved_after_teaching",
  ],
  ["MATH", ["Division", "Deling"], "2027-02-24", [2, 5], [0, 0], "not_checked_another_day"],
  [
    "MATH",
    ["Decimal fractions", "Desimale breuke"],
    "2027-02-17",
    [1, 5],
    [1, 4],
    "improved_after_teaching",
    true,
  ],
];
const FAMILY = [
  { id: "sample-neo", nickname: "Neo", avatarKey: "lion", grade: 6 },
  { id: "sample-lwazi", nickname: "Lwazi", avatarKey: "elephant", grade: 6 },
  { id: "sample-zanele", nickname: "Zanele", avatarKey: "rabbit", grade: 3, locked: true },
];
const EVENTS = [
  ["ev1", "sample-neo", "homework", ["Maths page 12", "Wiskunde bladsy 12"], 1, null, 0, false],
  ["ev2", "sample-neo", "test", ["Fractions test", "Breuketoets"], 5, "MATH", 3, false],
  ["ev3", "sample-lwazi", "sport", ["Soccer", "Sokker"], 2, null, 0, true],
  [
    "ev4",
    "sample-zanele",
    "project",
    ["My family poster", "Plakkaat oor my gesin"],
    9,
    null,
    0,
    false,
  ],
];

function sampleParent() {
  const at = (af) => (pair) => pair[af ? 1 : 0];
  const familyFor = () =>
    FAMILY.map(({ id, nickname, avatarKey }) => ({ id, nickname, avatarKey }));
  const childOf = (id) => {
    const c = FAMILY.find((x) => x.id === id);
    if (!c) throw Error("not_found");
    return c;
  };
  /** The website's own lines (src/i18n/parent/evidence.ts; phone-words.test.ts keeps them equal). */
  const kindsOf = (w) => [
    w(["In a new kind of task: Wraggies cannot see this yet.", "Wraggies kan nog nie sien of u kind dit in 'n nuwe soort taak kan gebruik nie."]),
    w(["School results: Wraggies has none.", "Wraggies het nie die skool se punte nie."]),
  ];
  const sum = (rows) =>
    rows.reduce(
      (t, [, r, n, hr, hn]) => ({
        own: { right: t.own.right + r, of: t.own.of + n },
        helped: { right: t.helped.right + hr, of: t.helped.of + hn },
        ...{ after: null, note: null },
      }),
      { own: { right: 0, of: 0 }, helped: { right: 0, of: 0 }, after: null, note: null },
    );
  const withKinds = (t, w) => ({ ...t, kinds: { shown: [], folded: t.own.of + t.helped.of > 0 ? kindsOf(w) : [] } });
  const isNeo = (c) => c.id === "sample-neo";
  const isLwazi = (c) => c.id === "sample-lwazi";
  /** Neo's topics between two days (everything when no first day is given). */
  const work = (c, w, from, to, subject) =>
    !isNeo(c)
      ? []
      : ITEMS.filter((x) => !subject || x[1] === subject).flatMap(
          ([id, code, title, group, rows, steps]) => {
            const mine = rows.filter(([day]) => (!from || day >= from) && (!to || day <= to));
            return mine.length ? [{ id, code, title: w(title), group, rows: mine, steps }] : [];
          },
        );
  const between = (from, to) => (day) => (!from || day >= from) && (!to || day <= to);
  const improved = (c, w, from, to, subject) =>
    (isNeo(c) ? IMPROVED : [])
      .filter((x) => (!subject || x[0] === subject) && between(from, to)(x[2]))
      .map(([, title, day, level, aloneOn]) => ({ title: w(title), day, level, aloneOn }));
  const lessons = (c, w, from, to, subject) =>
    (isNeo(c) ? LESSONS : [])
      .filter((x) => (!subject || x[0] === subject) && between(from, to)(x[2]))
      .map(([, title, day, b, a, verdict, mixed = false]) => ({
        title: w(title),
        day,
        before: { right: b[0], of: b[1] },
        after: { right: a[0], of: a[1] },
        verdict,
        stillRight: false,
        mixed,
      }));
  /** Two skills of Lwazi are still hard after three lessons: two requests to a grown-up. */
  const HARD = [
    [
      ["Dividing fractions", "Breuke deel"],
      ["dividing by a fraction", "deel deur 'n breuk"],
[
                    "Cut a slice of bread in half, then share one half between two people. How much does each get?",
                    "Sny 'n sny brood in die helfte en deel dan een helfte tussen twee mense. Hoeveel kry elkeen?",
                  ],
    ],
    [
      ["Comparing fractions", "Breuke vergelyk"],
      ["which of two fractions is bigger", "watter een van twee breuke groter is"],
      [
        "Fold one paper strip in 3 and one in 4. Which piece is bigger: a third or a quarter?",
        "Vou een papierstrook in 3 en een in 4. Watter stuk is groter: 'n derde of 'n kwart?",
      ],
    ],
  ];
  const hardStatus = [
    "Lwazi has had three short lessons on this, each in a different way. It is still hard alone.",
    "Lwazi het drie kort lesse hieroor gehad, elkeen op 'n ander manier. Dit is nog moeilik alleen.",
  ];
  const journeys = (c, w) =>
    isLwazi(c)
      ? HARD.map(([title]) => ({ title: w(title), label: "Waiting", status: w(hardStatus) }))
      : [];
  const asked = (w) =>
    HARD.map(([title]) => ({ kind: "asked", title: w(title), status: w(hardStatus) }));
  const youCan = (c, w) =>
    isNeo(c)
      ? { kind: "check_answers", count: 2 }
      : isLwazi(c)
        ? asked(w)[0]
        : { kind: "nothing" };
  const alsoAsked = (c, w) => (isLwazi(c) ? asked(w).slice(1) : []);
  /** The family home shows one short line, without how the teaching stands. */
  const homeLine = (c, w) => {
    const { kind, title, count } = youCan(c, w);
    return { kind, ...(title && { title }), ...(count && { count }) };
  };
  /** The bars and names of a week or month, in the shape of the server's own story. */
  const count = (n, w, one, more) => `${n} ${w(n === 1 ? one : more)}`;
  const Q = [["question", "vraag"], ["questions", "vrae"]];
  const story = (c, w, spans, title, now) => {
    const from = spans[0].from;
    const to = spans.at(-1).to;
    const items = work(c, w, from, to);
    const rows = (a, b) =>
      items.flatMap((x) => x.rows.filter(([day]) => day >= a && day <= b));
    const all = (rs) => ({
      alone: rs.reduce((n, r) => n + r[2], 0),
      helped: rs.reduce((n, r) => n + r[4], 0),
    });
    const sum2 = all(rows(from, to));
    if (sum2.alone + sum2.helped === 0) return null;
    const [alone, helped] = [w(["alone", "alleen"]), w(["with help or seen before", "met hulp of voorheen gesien"])];
    const named = [
      {
        id: "well",
        judged: true,
        heading: w(["Went well", "Dit het goed gegaan"]),
        items: items
          .filter((x) => x.group === "alone")
          .slice(0, 2)
          .map((x) => ({ title: x.title, say: w(["can do this alone", "kan dit alleen doen"]) })),
      },
      {
        id: "help",
        judged: true,
        heading: w(["Needed help", "Hier was hulp nodig"]),
        items: items
          .filter((x) => x.group === "needs")
          .slice(0, 2)
          .map((x) => ({
            title: x.title,
            say: w(["needs more teaching", "het nog onderrig nodig"]),
          })),
      },
    ].filter((x) => now && x.items.length > 0);
    return {
      title,
      questions: count(sum2.alone + sum2.helped, w, ...Q),
      none: null,
      bars: spans.map((x) => {
        const n = all(rows(x.from, x.to));
        return {
          label: x.label,
          ...n,
          ahead: x.from > TODAY,
          now: x.from <= TODAY && x.to >= TODAY,
          says: `${x.label}: ${count(n.alone + n.helped, w, ...Q)}, ${n.alone} ${alone}, ${n.helped} ${helped}`,
        };
      }),
      key: { alone: `${sum2.alone} ${alone}`, helped: `${sum2.helped} ${helped}` },
      soFar: null,
      named,
    };
  };
  const DAYS = [
    ["Mon", "Ma"],
    ["Tue", "Di"],
    ["Wed", "Wo"],
    ["Thu", "Do"],
    ["Fri", "Vr"],
    ["Sat", "Sa"],
    ["Sun", "So"],
  ];
  const weekOf = (monday, w) =>
    DAYS.map((d, i) => ({ from: add(monday, i), to: add(monday, i), label: w(d) }));
  /** Both sample months begin on a Monday (February and March 2027). */
  const weeksOf = (first, last) => {
    const spans = [];
    for (let from = first; from <= last; from = add(from, 7)) {
      const to = add(from, 6) < last ? add(from, 6) : last;
      spans.push({ from, to, label: `${Number(from.slice(8))}–${Number(to.slice(8))}` });
    }
    return spans;
  };
  const THIS_WEEK = ["This week", "Hierdie week"];
  const answer = (c, w) => {
    const alone = work(c, w).filter((x) => x.group === "alone").length;
    return {
      main:
        alone > 0
          ? w([`${c.nickname} can do ${alone} things alone.`, `${c.nickname} kan ${alone} dinge alleen doen.`])
          : null,
      facts: [],
      more: [],
    };
  };
  const nextFor = (c, w) =>
    isNeo(c)
      ? { kind: "offer", purpose: "teach", title: w(["Decimal fractions", "Desimale breuke"]), why: null }
      : { kind: "none", situation: isLwazi(c) ? "nothing_due" : "first_login", why: null };
  const readyCard = (w) => ({
    eventId: "ev2",
    childId: "sample-neo",
    title: w(["Fractions test", "Breuketoets"]),
    kind: "test",
    day: add(TODAY, 5),
    subjectName: w(SUBJECTS.MATH),
    ready: 2,
    about: [w(["You said this is what the school asks.", "U het gesê dit is wat die skool vra."])],
    sentence: w([
      "Neo is ready for two of the three topics. The plan gives decimal fractions more time.",
      "Neo is gereed vir twee van die drie onderwerpe. Die plan gee desimale breuke meer tyd.",
    ]),
    topics: [
      {
        id: "m6",
        title: w(["Decimal fractions", "Desimale breuke"]),
        readiness: "needs_work",
        practise: true,
        onlyParts: false,
        markedByParent: false,
      },
      {
        id: "m2",
        title: w(["Equivalent fractions", "Ekwivalente breuke"]),
        readiness: "ready",
        practise: true,
        onlyParts: false,
        markedByParent: false,
      },
      {
        id: "m3",
        title: w(["Adding fractions", "Breuke optel"]),
        readiness: "ready",
        practise: true,
        onlyParts: false,
        markedByParent: false,
      },
    ],
  });
  const events = (w, days) =>
    EVENTS.filter((e) => e[4] < days).map(
      ([id, childId, kind, title, inDays, code, topics, weekly]) => ({
        id,
        day: add(TODAY, inDays),
        kind,
        title: w(title),
        subjectName: code && w(SUBJECTS[code]),
        startTime: kind === "sport" ? "15:00" : null,
        endTime: kind === "sport" ? "16:00" : null,
        topics,
        weekly,
        hasWorks: false,
        done: false,
        child: familyFor().find((c) => c.id === childId),
      }),
    );
  const period = (kind, p, w, af) => {
    const c = childOf(p.childId);
    const month = kind === "month";
    const first = month ? TODAY.slice(0, 8) + "01" : "2027-03-01";
    const asked = month ? p.month && `${p.month}-01` : p.week;
    const oldest = month ? "2027-02-01" : "2027-02-08";
    const from = asked && asked >= oldest && asked <= first ? asked : first;
    const to = month ? add(from === first ? "2027-04-01" : first, -1) : add(from, 6);
    const items = work(c, w, from, to);
    const now = from === first;
    const days = new Set(items.flatMap((x) => x.rows.map((r) => r[0])));
    const mine = lessons(c, w, from, to);
    return {
      version: 1,
      language: af ? "af" : "en",
      showsDraft: true,
      child: { id: c.id, nickname: c.nickname, grade: c.grade },
      kind,
      from,
      to,
      before: from > oldest ? (month ? oldest : add(from, -7)) : null,
      after: now ? null : month ? first : add(from, 7),
      sessions: days.size,
      minutes: days.size * 14,
      games: isNeo(c) && now ? 1 : 0,
      tests: isNeo(c) ? TESTS.filter((t) => between(from, to)(t[2])).length : 0,
      taught: mine.length,
      helpLessons: null,
      topics: items.map((x) => ({ id: x.id, title: x.title, official: null, subject: w(SUBJECTS[x.code]) })),
      answers: withKinds(sum(items.flatMap((x) => x.rows)), w),
      story: story(c, w, month ? weeksOf(from, to) : weekOf(from, w), "", now),
      improved: improved(c, w, from, to),
      lessons: mine,
      journeys: now ? journeys(c, w) : [],
      toldElsewhere: !!mine.length || isLwazi(c),
      next: now ? nextFor(c, w) : null,
      youCan: now ? youCan(c, w) : null,
      alsoAsked: now ? alsoAsked(c, w) : [],
    };
  };
  const testRow = (w, [id, code, day, marks, of, waiting]) => ({
    id,
    kind: "full",
    title: w(SUBJECTS[code]),
    subjectName: w(SUBJECTS[code]),
    day,
    time: "16:20",
    completed: true,
    answered: 20,
    total: 20,
    marks,
    of,
    waiting,
    byParent: 0,
  });

  const pages = {
    home: (_p, w) => ({
      version: 1,
      today: TODAY,
      showsDraft: true,
      children: FAMILY.map((c) => ({
        ...c,
        locked: c.locked === true,
        lastActive: isNeo(c)
          ? { day: "2027-03-02", time: "16:40" }
          : isLwazi(c)
            ? { day: "2027-02-26", time: "17:05" }
            : null,
        learning: {
          activity: null,
          answer: answer(c, w),
          story: story(c, w, weekOf("2027-03-01", w), w(THIS_WEEK), true),
          groups: ["alone", "learning", "needs", "unknown"].map((group) => ({
            group,
            count: work(c, w).filter((x) => x.group === group).length,
          })),
          youCan: homeLine(c, w),
          alsoAsked: alsoAsked(c, w).map(({ kind, title }) => ({ kind, title })),
        },
      })),
      changed: null,
      coming: [readyCard(w)],
      reminders: events(w, 8).slice(0, 1),
    }),
    progress: (p, w, af) => {
      const c = childOf(p.childId);
      const subject = isNeo(c) && SUBJECTS[p.subject] ? p.subject : null;
      const span = ["month", "week"].includes(p.period) ? p.period : "all";
      const from = span === "all" ? null : "2027-03-01";
      const all = work(c, w);
      const items = work(c, w, from, null, subject);
      const order = ["alone", "learning", "needs", "unknown"];
      const codes = [...new Set(all.map((x) => x.code))];
      return {
        version: 1,
        language: af ? "af" : "en",
        today: TODAY,
        showsDraft: true,
        child: { id: c.id, nickname: c.nickname, grade: c.grade },
        family: familyFor(),
        filter: { subject, period: span },
        practised: all.length > 0,
        aloneBefore: all.some((x) => x.steps && x.group === "alone"),
        choices: codes.map((code) => ({ code, name: w(SUBJECTS[code]) })),
        tests: (isNeo(c) ? TESTS : [])
          .filter((t) => (!subject || t[1] === subject) && between(from)(t[2]))
          .map(([id, code, day, marks, of, waiting, metBefore = 0]) => ({
            id,
            subject: code,
            subjectName: w(SUBJECTS[code]),
            day,
            marks,
            of,
            waiting,
            metBefore,
            byParent: 0,
          }))
          .sort((a, b) => a.day.localeCompare(b.day)),
        improved: improved(c, w, from, null, subject),
        subjects: codes
          .filter((code) => items.some((x) => x.code === code))
          .map((code) => ({
            code,
            name: w(SUBJECTS[code]),
            practised: {
              done: all.filter((x) => x.code === code).length,
              of: code === "MATH" ? 32 : 18,
            },
            items: items
              .filter((x) => x.code === code)
              .sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group))
              .map((x) => ({
                id: x.id,
                title: x.title,
                official: null,
                group: x.group,
                steps: !!x.steps,
                slippedSince: x.steps?.slippedSince ?? null,
                notYetLater: x.steps?.notYetLater ?? null,
                answers: withKinds(sum(x.rows), w),
                says: saysOf(x.group, w),
              })),
          })),
        answers: withKinds(sum(items.flatMap((x) => x.rows)), w),
        answer: answer(c, w),
        story: story(c, w, weekOf("2027-03-01", w), w(THIS_WEEK), true),
        next: nextFor(c, w),
        youCan: youCan(c, w),
        alsoAsked: alsoAsked(c, w),
        changed: null,
        coming: isNeo(c) ? [readyCard(w)] : [],
        helpLessons: null,
        lessons: lessons(c, w, from, null, subject),
        journeys: journeys(c, w),
        moreJourneys: false,
      };
    },
    week: (p, w, af) => period("week", p, w, af),
    month: (p, w, af) => period("month", p, w, af),
    lessons: (p, w, af) => {
      const c = childOf(p.childId);
      return {
        version: 1,
        language: af ? "af" : "en",
        showsDraft: true,
        child: { id: c.id, nickname: c.nickname },
        lessons: isLwazi(c)
          ? HARD.map(([, about, together]) => ({
                about: w(about),
                mixUp: false,
                status: w(hardStatus),
                episode: 1,
                label: "Waiting",
                steps: [],
                next: w([
                  "This part rests for a while. Lwazi can do everything else.",
                  "Hierdie deel rus 'n rukkie. Lwazi kan alles anders doen.",
                ]),
                practice: "",
                headsUp: null,
                update: null,
                asked: {
                  text: w([
                    "A few minutes with a grown-up may help more than another lesson on the screen.",
                    "'n Paar minute saam met 'n grootmens kan dalk meer help as nog 'n les op die skerm.",
                  ]),
                  doTogether: w(together),
                },
                nothingToDo: false,
                timeline: [
                  { on: w(["19 Feb", "19 Feb."]), text: w(["First lesson.", "Eerste les."]) },
                  {
                    on: w(["26 Feb", "26 Feb."]),
                    text: w(["Third lesson, with pictures.", "Derde les, met prente."]),
                  },
                ],
                seenElsewhere: [],
              }))
          : [],
      };
    },
    tests: (p, w) => {
      const c = childOf(p.childId);
      return {
        version: 1,
        today: TODAY,
        child: { id: c.id, nickname: c.nickname },
        tests: isNeo(c)
          ? [...TESTS].sort((a, b) => b[2].localeCompare(a[2])).map((t) => testRow(w, t))
          : [],
      };
    },
    test: (p, w, af) => {
      const c = childOf(p.childId);
      const t = isNeo(c) && TESTS.find((x) => x[0] === p.testId);
      if (!t) throw Error("not_found");
      const row = testRow(w, t);
      const marked = (index, prompt, given, right, workedStep) => ({
        index,
        prompt: w(prompt),
        given: w(given),
        right: w(right),
        correct: given[0] === right[0],
        workedStep: w(workedStep),
        marks: 1,
        marksAwarded: given[0] === right[0] ? 1 : 0,
        markedBy: "app",
        nearMiss: null,
        written: null,
      });
      const waiting = (index, prompt, given, right, pointsEn) => ({
        ...marked(index, prompt, given, right, ["", ""]),
        correct: false,
        marks: pointsEn.length,
        marksAwarded: null,
        markedBy: "waiting",
        written: {
          onPaper: false,
          accept: [],
          points: [],
          pointsEn,
          pointsTicked: [],
          reasonNeedsFirst: false,
          spellingCounts: false,
        },
      });
      const same = (x) => [x, x];
      const answers =
        t[1] === "MATH"
          ? [
              marked(0, same("3/4 + 1/4 = ?"), same("4/8"), same("1"), [
                "The parts are the same size, so add the tops only: 4/4 = 1.",
                "Die dele is ewe groot, so tel net die bo-getalle op: 4/4 = 1.",
              ]),
              marked(1, same("6 × 7 = ?"), same("42"), same("42"), same("6 × 7 = 42")),
            ]
          : [
              marked(
                0,
                ["Where did the boy leave his bag?", "Waar het die seun sy tas gelos?"],
                ["At home", "By die huis"],
                ["At home", "By die huis"],
                ["Paragraph 1 says it.", "Paragraaf 1 sê dit."],
              ),
            ];
      if (row.waiting > 0)
        answers.push(
          waiting(
            1,
            ["Why did the boy go back home?", "Hoekom het die seun teruggegaan huis toe?"],
            ["Because he forgot his bag.", "Omdat hy sy tas vergeet het."],
            ["He had left his bag at home.", "Hy het sy tas by die huis gelos."],
            ["He went back", "for his bag"],
          ),
          waiting(
            2,
            ["How do you think he felt?", "Hoe dink jy het hy gevoel?"],
            ["Worried", "Bekommerd"],
            ["Worried, because he was late.", "Bekommerd, omdat hy laat was."],
            ["A feeling that fits", "a reason from the story"],
          ),
        );
      return {
        version: 1,
        language: af ? "af" : "en",
        today: TODAY,
        showsDraft: true,
        child: { id: c.id, nickname: c.nickname },
        id: row.id,
        title: row.title,
        subjectName: row.subjectName,
        shapedLike: null,
        day: row.day,
        time: row.time,
        completed: true,
        total: 20,
        marks: row.marks,
        of: row.of,
        minutes: 30,
        minutesTaken: 26,
        metBefore: 0,
        perTopic: [
          {
            id: "x",
            title: w(["All topics", "Alle onderwerpe"]),
            marks: row.marks,
            of: row.of,
            notAnswered: 0,
            waiting: row.waiting,
            waitingText:
              row.waiting > 0
                ? w([`${row.waiting} answers still to check`, `nog ${row.waiting} antwoorde om na te sien`])
                : null,
          },
        ],
        workOnNext: [],
        restsOn: "",
        notKnownYet: null,
        mixUps: [],
        onPaper: [],
        missingTopics: [],
        partsNotAsked: [],
        corrected: null,
        exam: null,
        answers,
      };
    },
    ready: (p, w) => {
      if (p.eventId !== "ev2") throw Error("not_found");
      const card = readyCard(w);
      return {
        version: 1,
        today: TODAY,
        showsDraft: true,
        child: { id: "sample-neo", nickname: "Neo" },
        event: { id: "ev2", title: card.title, day: card.day },
        card: {
          ...card,
          brief: {
            lines: [
              {
                title: w(["Going well", "Gaan goed"]),
                text: w(["Common fractions; Whole numbers.", "Gewone breuke; Heelgetalle."]),
              },
              {
                title: w(["Needs attention", "Het aandag nodig"]),
                text: w(["Decimal fractions.", "Desimale breuke."]),
              },
            ],
            scope: w([
              "This is only about the topics ticked for this test, and what was practised here. The school's paper may ask other things too.",
              "Dit gaan net oor die onderwerpe wat u vir hierdie toets gemerk het en wat hier geoefen is. Die skool kan ook ander dinge vra.",
            ]),
          },
          shortOfDays: false,
          check: { got: 6, of: 10, waiting: 0, byParent: 2 },
          rehearsal: null,
          metBefore: 0,
          notAlone: 0,
        },
        help: {
          topic: w(["Decimal fractions", "Desimale breuke"]),
          questions: [
            {
              question: w(["Which is more: 0,5 or 0,25?", "Watter een is meer: 0,5 of 0,25?"]),
              choices: ["0,5", "0,25"],
              answer: "0,5",
            },
          ],
          watchOut: null,
        },
      };
    },
    calendar: (p, w) => {
      const weeks = p.weeks === "12" ? 12 : 4;
      return {
        version: 1,
        today: TODAY,
        weeks,
        children: familyFor(),
        items: events(w, weeks * 7).sort((a, b) => a.day.localeCompare(b.day)),
        reminders: events(w, 8).slice(0, 1),
      };
    },
  };
  return {
    /** The same call the parent area makes of any source: a screen's name and its choices. */
    async load(name, { language, ...params }) {
      const af = language === "af";
      return pages[name](params, at(af), af);
    },
  };
}
module.exports = { sampleParent, SAMPLE_CHILDREN: FAMILY.map((c) => c.id), TODAY };
