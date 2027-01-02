/**
 * What a combined update does to the content, before and after (founder, 1 January 2027). Reductions
 * come first, each by its id, never taken off against a gain.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/content-report.ts before.json after.json --out file.md
 *   ... before.json after.json --check     fails when a loss is not in docs/review/content/reductions.json
 *
 * The two files come from content-snapshot.ts. Another register: --register file.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import {
  atRisk,
  compare,
  explains,
  LANGS,
  MEASURES,
  problems,
  reduced,
  rows,
  standIn,
  usable,
  type Change,
  type Lang,
  type Measure,
  type Question,
  type Register,
  type Row,
  type Snapshot,
} from "./content-compare";

const REGISTER = "docs/review/content/reductions.json";
const LANGUAGE: Record<Lang, string> = { en: "English", af: "Afrikaans" };
const SOURCES: Record<Question["source"], string> = {
  tap: "Hand-written, tapped or typed",
  written: "Written answers (practice tests)",
  made: "Kinds of sum made by code (each gives many sums)",
  checkup: "Kinds of check-up question",
};
const place = (p: { subject: string; grade: number }) => `${p.subject} Grade ${p.grade}`;
const number = (n: number) => `${Math.round(n * 100) / 100}`;
const move = (a: number, b: number) =>
  a === b ? `${a}` : `${a} → ${b} (${b > a ? "+" : "−"}${Math.abs(b - a)})`;
const table = (head: string[], body: (string | number)[][]) =>
  body.length
    ? [head, head.map(() => "---"), ...body].map((r) => `| ${r.join(" | ")} |`).join("\n")
    : "None.";
function grouped<T>(list: readonly T[], key: (x: T) => string) {
  return [...Map.groupBy(list, key)].sort(([a], [b]) =>
    a.localeCompare(b, "en", { numeric: true }),
  );
}
const fold = (title: string, text: string) =>
  `<details><summary>${title}</summary>\n\n${text}\n\n</details>`;

/** Changes by place, language, measure and reason, with every id. */
const byReason = (list: readonly Change[], entries: Register["entries"] | null) =>
  table(
    ["Where", "What", "How many", ...(entries ? ["Why", "In the register"] : []), "Ids"],
    grouped(list, (c) => `${place(c)}, ${LANGUAGE[c.lang]}|${c.measure}|${reason(c)}`).map(
      ([k, cs]) => {
        const [where, measure, why] = k.split("|");
        const said = cs.filter((c) => entries?.some((e) => explains(e, c))).length;
        return [
          ...[where, measure, cs.length],
          ...(entries
            ? [why || "–", said === cs.length ? "yes" : `**no** (${said} of ${cs.length})`]
            : []),
          cs.map((c) => c.id + share(c)).join(", "),
        ];
      },
    ),
  );
/** "13 before, 7 after" belongs to one objective: shown with its id. */
const isCount = (c: Change) => /^\d+ before/.test(c.note ?? "");
const reason = (c: Change) => (isCount(c) ? "fewer questions of one kind" : (c.note ?? ""));
const share = (c: Change) =>
  isCount(c)
    ? ` (${c.note})`
    : c.from % 1 || c.to % 1
      ? ` (${number(c.from * 100)}% → ${number(c.to * 100)}% of its sums)`
      : "";

const scopeTable = (list: Row[]) =>
  table(
    ["Where", "Language", "What", "Before → after", "Lost", "Gained", ""],
    // The same in both languages: one line.
    grouped(list, (r) => [r.key, r.measure, r.before, r.after, r.lost, r.gained].join("|")).map(
      ([, [r, other]]) => [
        r.key,
        other ? "both" : LANGUAGE[r.lang],
        MEASURES[r.measure],
        move(r.before, r.after),
        r.lost,
        r.gained,
        r.after < r.before ? "**went down**" : "**hidden behind a gain**",
      ],
    ),
  );

export function report(before: Snapshot, after: Snapshot, register: Register): string {
  const c = compare(before, after);
  const bad = problems(c, after, register);
  const risk = atRisk(after);
  const scope = (key: Parameters<typeof rows>[3]) => rows(before, after, c, key);
  const cells = scope(place);
  const subjects = scope((p) => p.subject);
  const grades = scope((p) => `Grade ${p.grade}`);
  const objectives = scope((p) => p.objective);
  const open = register.entries.filter((e) => e.state === "open");
  const lostQuestions = new Set(c.losses.filter((l) => l.measure === "question").map((l) => l.id));
  const count = (list: readonly Change[], ...m: Measure[]) => {
    const of = list.filter((x) => m.includes(x.measure));
    return LANGS.map((l) => `${of.filter((x) => x.lang === l).length} ${LANGUAGE[l]}`).join(", ");
  };
  const all = (s: Snapshot, f: (q: Question) => boolean) => s.questions.filter(f).length;
  const both = (f: (q: Question) => boolean) => move(all(before, f), all(after, f));
  const inLang = (s: Snapshot, l: Lang, f: (q: Question) => boolean) =>
    all(s, (q) => usable(q) && !!q.by[l] && f(q));
  const sum = (m: Measure, l: Lang) => {
    const of = subjects.filter((r) => r.measure === m && r.lang === l);
    const add = (f: (r: Row) => number) => of.reduce((n, r) => n + f(r), 0);
    return move(
      add((r) => r.before),
      add((r) => r.after),
    );
  };
  const held = after.questions.filter((q) => q.held);
  const bare = after.retired.filter((r) => !usable(standIn(r.id, after) ?? undefined));
  const e = after.enough;
  const [check, whole] = [e.alone + e.later, e.alone + e.later + e.lesson];

  const out: string[] = [];
  const add = (...s: string[]) => out.push(...s);
  add(
    `# Content before and after: ${before.name} → ${after.name}`,
    "Made by `scripts/review/content-report.ts` from files only. It counts content. It does not say that a lesson teaches well, or that children learn.",
    c.losses.length === 0
      ? "**No reductions.** Nothing was lost in any subject, grade, objective or language."
      : `**Reductions found.** ${lostQuestions.size} questions can no longer be asked (in one language or both). Lessons lost: ${count(c.losses, "teaching")}. Second ways lost: ${count(c.losses, "second way")}. Objectives that fell below "enough questions" on any count: ${new Set(c.losses.filter((l) => l.measure.startsWith("enough")).map((l) => l.id)).size}.`,
    bad.length
      ? `**The check fails: ${bad.length} points are not explained in the register** (\`${REGISTER}\`).`
      : "The check passes: every loss, if there is one, is explained in the register. An explained loss is still a loss and is listed below.",
    `**At risk, not lost:** ${new Set(risk.objectives.map((x) => x.id)).size} objectives would fall below "enough questions" if their doubted questions turned out to be wrong (section 2).`,

    "## 1. Reductions",
    "A place is listed when it went down, and also when it lost something while the total stayed the same or grew. Losses are never taken off against gains.",
    "### By subject",
    scopeTable(subjects.filter(reduced)),
    "### By grade",
    scopeTable(grades.filter(reduced)),
    "### By subject and grade",
    scopeTable(cells.filter(reduced)),
    "### By objective",
    scopeTable(objectives.filter(reduced)),
    "### Every loss by id",
    byReason(c.losses, register.entries),
    "### Retired questions that nothing replaces",
    table(
      ["Retired", "Listed replacement", "Why it was retired"],
      bare.map((r) => [r.id, r.by ?? "none", r.why]),
    ),
    "### Held back in the newer version",
    `No child is asked these ${held.length} (the hold list and \`held-content.ts\`). They stay missing until they are corrected and read again. New since ${before.name}: ${held.filter((q) => before.questions.some((b) => b.id === q.id && !b.held)).length}.`,
    table(
      ["Where", "Ids"],
      grouped(held, place).map(([k, qs]) => [k, qs.map((q) => q.id).join(", ")]),
    ),
    "### Not explained yet",
    bad.length ? fold(`${bad.length} points`, bad.map((x) => `- ${x}`).join("\n")) : "Nothing.",

    "## 2. At risk, not lost",
    `Somebody doubts ${risk.doubted.length} questions (\`src/evidence/doubted-questions.ts\`; the findings are in \`docs/review/uei1/content-findings.md\`). Children still get them, and their marks count as before, also for work done alone and later. Only the mix-up that a wrong answer names is not used as a reason. So nothing is lost today, and these questions are counted as usable everywhere in this report.`,
    "If every doubted question turned out to be wrong, these objectives would no longer have enough questions. None of this is in the reductions above.",
    table(
      [
        "Where",
        "Language",
        "Would fall below",
        "Objectives: questions now → without the doubted ones",
      ],
      grouped(risk.objectives, (x) => `${place(x)}|${LANGUAGE[x.lang]}|${x.measure}`).map(
        ([k, xs]) => [...k.split("|"), xs.map((x) => `${x.id} (${x.from} → ${x.to})`).join(", ")],
      ),
    ),
    "Plan: a teacher or first-language reader looks at each finding. A question that is fine comes off the list of doubts. A wrong one is corrected under a new id, or replaced.",
    fold(
      `The ${risk.doubted.length} doubted questions`,
      table(
        ["Where", "Ids"],
        grouped(risk.doubted, place).map(([k, qs]) => [k, qs.map((q) => q.id).join(", ")]),
      ),
    ),
  );

  const sources = Object.keys(SOURCES) as Question["source"][];
  const changed = (x: (typeof c.corrected)[number]) => x.id + (x.moved ? ` (now ${x.moved})` : "");
  const marking = c.corrected.filter((x) => x.marking);
  const wording = c.corrected.filter((x) => x.wording && !x.marking);
  const list = (ids: string[]) => (ids.length ? ids.join(", ") : "none");
  add(
    "## 3. Questions",
    table(
      ["", "Before → after"],
      [
        ["**All questions in the files**", both(() => true)],
        ...sources.map((s) => [SOURCES[s], both((q) => q.source === s)]),
        ["Held back", both((q) => !!q.held)],
        ["Retired, kept for old answers only", move(before.retired.length, after.retired.length)],
      ],
    ),
    table(
      ["What happened", "How many", "Which"],
      [
        [
          "Added",
          c.added.length,
          grouped(c.added, place)
            .map(([k, qs]) => `${k}: ${qs.map((q) => q.id).join(", ")}`)
            .join("<br>") || "none",
        ],
        [
          "Corrected: **the marking changed** (answer, options, accepted answers, settings or format)",
          marking.length,
          list(marking.map(changed)),
        ],
        ["Corrected: only words changed", wording.length, list(wording.map(changed))],
        [
          "Moved to another objective",
          c.corrected.filter((x) => x.moved).length,
          list(c.corrected.filter((x) => x.moved).map(changed)),
        ],
        ["Retired in this update", c.newlyRetired.length, list(c.newlyRetired.map((r) => r.id))],
        [
          "Replaced by a new question",
          c.replaced.length,
          list(c.replaced.map((r) => `${r.id} → ${r.by}`)),
        ],
        ["Gone without a new question", c.gone.length, list(c.gone.map((r) => r.id))],
      ],
    ),
    'For a sum made by code, "the marking changed" means that its settings, or the numbers and answers the code makes from the same start, are different now.',

    "## 4. Lessons",
    table(
      ["Questions children can be asked", ...LANGS.map((l) => LANGUAGE[l])],
      [
        ["All", ...LANGS.map((l) => sum("question", l))],
        ["With a lesson", ...LANGS.map((l) => sum("teaching", l))],
        ["With two ways of explaining", ...LANGS.map((l) => sum("second way", l))],
        [
          "A lesson for some of its sums only",
          ...LANGS.map((l) => {
            const some = (q: Question) => q.by[l]!.taught > 0 && q.by[l]!.taught < 1;
            return move(inLang(before, l, some), inLang(after, l, some));
          }),
        ],
      ],
    ),
    "A question in two languages is counted once in each. Check-up questions have lessons of their own, which are not counted here; written answers have none.",
    `### Lost: ${count(c.losses, "teaching")}; second way ${count(c.losses, "second way")}`,
    byReason(
      c.losses.filter((x) => ["teaching", "second way"].includes(x.measure)),
      register.entries,
    ),
    `### Gained: ${count(c.gains, "teaching")}; second way ${count(c.gains, "second way")}`,
    fold(
      "Every id",
      byReason(
        c.gains.filter((x) => ["teaching", "second way"].includes(x.measure)),
        null,
      ),
    ),
    `### Still a lesson, but another one: ${c.kindChanged.length}`,
    "Not a loss by count. Somebody should read whether the new lesson fits.",
    fold(
      "Every id",
      table(
        ["From → to", "How many", "Ids"],
        grouped(c.kindChanged, (x) => `${x.from} → ${x.to} (${LANGUAGE[x.lang]})`).map(
          ([k, xs]) => [k, xs.length, xs.map((x) => x.id).join(", ")],
        ),
      ),
    ),
  );

  // ---- per subject and grade
  const at = new Map(cells.map((r) => [`${r.key}|${r.lang}|${r.measure}`, r]));
  const cell = (k: string, l: Lang, m: Measure) => {
    const r = at.get(`${k}|${l}|${m}`);
    return r ? `${move(r.before, r.after)}${reduced(r) ? " ▼" : ""}` : "0";
  };
  const places = grouped(after.questions.concat(before.questions), place).map(([k]) => k);
  const perPlace = (f: (k: string, l: Lang) => (string | number)[]) =>
    places.flatMap((k) =>
      LANGS.filter((l) => at.has(`${k}|${l}|question`)).map((l) => [k, LANGUAGE[l], ...f(k, l)]),
    );
  const asked = (s: Snapshot, f: (q: Question, l: Lang) => boolean) => {
    const n = new Map<string, Set<string>>();
    for (const q of s.questions)
      for (const l of LANGS)
        if (usable(q) && q.by[l] && f(q, l)) {
          const k = `${place(q)}|${l}`;
          n.set(k, (n.get(k) ?? new Set()).add(q.objective));
        }
    return (k: string, l: Lang) => n.get(`${k}|${l}`)?.size ?? 0;
  };
  const any = [before, after].map((s) => asked(s, () => true));
  const taught = [before, after].map((s) => asked(s, (q, l) => q.by[l]!.taught > 0));
  const percent = (k: string, l: Lang) => {
    const ordinary = (q: Question) => place(q) === k && (q.source === "tap" || q.source === "made");
    const all = inLang(after, l, ordinary);
    return all
      ? `${Math.round((inLang(after, l, (q) => ordinary(q) && q.by[l]!.taught === 1) / all) * 100)}%`
      : "–";
  };
  add(
    "## 5. Coverage per subject and grade",
    '▼ marks a place that went down or lost something. "Share": of the practice questions (not written answers or check-ups), how many have a lesson in the newer version.',
    table(
      [
        "Where",
        "Language",
        "Questions",
        "With a lesson",
        "Share",
        "Two ways",
        "Objectives asked about",
        "Objectives with any lesson",
      ],
      perPlace((k, l) => [
        cell(k, l, "question"),
        cell(k, l, "teaching"),
        percent(k, l),
        cell(k, l, "second way"),
        move(any[0](k, l), any[1](k, l)),
        move(taught[0](k, l), taught[1](k, l)),
      ]),
    ),
    "## 6. Objectives with enough questions to check alone, and again later",
    `"Enough" is ${check} different questions of one kind: ${e.alone} alone and ${e.later} later (\`RULES\` in \`src/diagnosis/evidence.ts\`). With the ${e.lesson} that a lesson itself uses it is ${whole} (\`docs/specs/uei-scale-plan.md\`, section 2). Both versions are measured by the rule of the newer one.`,
    '"Own" looks at the objective\'s own questions. "Topic" also takes the same kind from the rest of its topic, which the planned step may do; the later questions may only come from objectives already seen alone, so "topic" is an upper limit. Left out: questions held back or retired, puzzles, written answers, check-ups, and two kinds that are not one skill (the lesson made from the hint of a question, and true or false). Broad kinds such as "fill the gap" are counted until a teacher has said whether they are one skill. It says nothing about whether the questions are good enough.',
    table(
      [
        "Where",
        "Language",
        "In the plan",
        `Own, ${check}`,
        `Own, ${whole}`,
        `Topic, ${check}`,
        `Topic, ${whole}`,
      ],
      [
        ...LANGS.map((l) => [
          "**All**",
          LANGUAGE[l],
          after.objectives.length,
          ...(
            [
              "enough alone",
              "enough with lesson",
              "enough in topic",
              "enough in topic with lesson",
            ] as const
          ).map((m) => sum(m, l)),
        ]),
        ...perPlace((k, l) => [
          after.objectives.filter((o) => place(o) === k).length,
          ...(
            [
              "enough alone",
              "enough with lesson",
              "enough in topic",
              "enough in topic with lesson",
            ] as const
          ).map((m) => cell(k, l, m)),
        ]),
      ],
    ),
  );

  add(
    "## 7. Four different things: draft, read, validated, open to children",
    statuses(before, after),
  );
  add(
    "## 8. The register of explained losses",
    table(
      ["State", "What is lost", "Why", "Plan", "Seen in this update", "Ids"],
      register.entries.map((x) => [
        x.state,
        x.lost.join(", ") + (x.lang ? ` (${LANGUAGE[x.lang]})` : ""),
        ...[x.why, x.plan],
        c.losses.some((l) => explains(x, l)) ? "yes" : "no",
        x.ids.join(", "),
      ]),
    ),
    `${open.length} open. An open entry that is not seen in this update is an older loss that is still there.`,
    "## 9. What these files cannot tell",
    [
      "- Which questions were approved by the founder or read by a teacher in a database: those records are in the table `ContentApproval`.",
      "- Whether a database holds this version, or what children answered. Learning histories are not touched or read here.",
      `- For sums made by code, a lesson was looked for in ${24} sums in each language, not in every possible sum.`,
      "- The website can draw a few lessons about maps that the phone app does not show. They are counted as lessons.",
      ...[before, after].flatMap((s) => s.notRead.map((x) => `- Not in ${s.name}: ${x}`)),
    ].join("\n"),
  );
  return out.join("\n\n") + "\n";
}

function statuses(before: Snapshot, after: Snapshot): string {
  const ids = (s: Snapshot) => new Set(s.reviewed.map((r) => r.id));
  const [was, now] = [ids(before), ids(after)];
  const n = (s: Snapshot, f: (q: Question) => boolean) => s.questions.filter(f).length;
  const lesson = (q: Question) => usable(q) && LANGS.some((l) => q.by[l]?.lesson);
  const production = (s: Snapshot) => (s.gate?.production ? "not recorded in files" : "0");
  const line = (f: (q: Question) => boolean) => [
    move(n(before, f), n(after, f)),
    move(
      n(before, (q) => f(q) && was.has(q.id)),
      n(after, (q) => f(q) && now.has(q.id)),
    ),
    "not recorded in files",
    move(
      n(before, (q) => f(q) && usable(q)),
      n(after, (q) => f(q) && usable(q)),
    ),
  ];
  const sources = [...new Set(after.reviewed.map((r) => r.source))];
  return [
    table(
      [
        "",
        "Draft",
        "Independently read (AI only, not a teacher)",
        "Teacher-validated",
        "Open to children: preview",
        "Open to children: production",
      ],
      [
        ["**Questions**", ...line(() => true), production(after)],
        [
          "**Questions with a lesson**",
          move(n(before, lesson), n(after, lesson)),
          "no record per lesson",
          "not recorded in files",
          move(n(before, lesson), n(after, lesson)),
          "0",
        ],
        ...grouped(after.questions, place).map(([k]) => [
          k,
          ...line((q) => place(q) === k),
          production(after),
        ]),
      ],
    ),
    [
      "- **Draft:** every question in the files enters a database as a draft. A database may say more; files cannot.",
      `- **Independently read:** questions named as passed in a written record (${sources.map((x) => `\`${x}\``).join(", ") || "none found"}). For all others, and for lessons, the files have no record per item.`,
      "- **Teacher-validated:** lives only in the database (`ContentApproval`, basis `teacher`). Nothing in the files says that a teacher validated a question or a lesson. Founder approval is another record (basis `founder`) and is not this.",
      `- **Preview:** it may show drafts (\`ALLOW_DRAFT_CONTENT\`), so a child there can get every question that is not held back, once the database holds this version. Version allowed for the preview: ${gate(after, "preview")}. An upper limit: a few questions lie outside every round.`,
      `- **Production:** drafts are off there. Version allowed for production: ${gate(after, "production")}. ${after.gate?.production ? "How many of its questions are approved is only in the database." : "So nothing from these files may be put in it."} The lessons counted here are drafts and open only where drafts are allowed.`,
    ].join("\n"),
  ].join("\n\n");
}
const gate = (s: Snapshot, at: "preview" | "production") =>
  s.gate?.[at] ? `\`${s.gate[at].slice(0, 8)}\`` : "none";

const read = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;
async function main() {
  const args = process.argv.slice(2);
  const option = (name: string) =>
    args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : undefined;
  const register = read<Register>(option("--register") ?? REGISTER);
  const out = option("--out");
  const checking = args.includes("--check");
  const files = args.filter((a) => !a.startsWith("--"));
  if (files.length !== 2) throw new Error("Give two snapshots: before.json after.json");
  const [before, after] = files.map((f) => read<Snapshot>(f));
  const text = await format(report(before, after, register), {
    parser: "markdown",
    printWidth: 100,
  });
  if (out) writeFileSync(out, text);
  else if (!checking) console.log(text);
  if (!checking) return;
  const bad = problems(compare(before, after), after, register);
  for (const x of bad) console.log(x);
  console.log(bad.length ? `\n${bad.length} not explained.` : "Every loss is in the register.");
  if (bad.length) process.exitCode = 1;
}
if (process.argv[1]?.endsWith("content-report.ts")) void main();
