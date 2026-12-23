/**
 * The teacher's review sheet for the Stage 49b-3 draft content: every idea in child language,
 * explanations A and B screen by screen with their pictures, every idea check with examples and
 * what each mix-up would answer, the separation sweep, the reason choices and the messages,
 * in English and Afrikaans. Made by `npm run review:ideas`; a test checks it is up to date.
 */
import { WHY_WORDS } from "./why-wording";
import { MIX_UP_IDEAS, type Idea } from "./fractions-ideas";
import { CHECK_KEYS, IDEA_CHECKS, makeCheck, renderCheck, separationSweep } from "./idea-checks";
import type { IdeaContent } from "./idea-content";
import { drawPicture, type IdeaPicture } from "./idea-pictures";
import { seededRng } from "@/practice/numbers";

export const PICTURE_FOLDER = "stage-49b-pictures";
const MARK = "**Teacher's mark:** ☐ Agree ☐ Change ☐ Unsure. Notes: ______________________________";
const EXAMPLES = 3;

export type ReviewSheet = { markdown: string; pictures: Map<string, string> };

/** Seeds are fixed so the sheet only changes when the content or the code does. */
const PART = {
  saw: "What we saw",
  think: "What we think may be happening",
  next: "What Learners will do next",
};
const seedFor = (key: string) => [...key].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;

export function ideasReviewSheet(
  content: IdeaContent,
  source: string,
  mixUpNames: Record<string, string>,
): ReviewSheet {
  const pictures = new Map<string, string>();
  const out: string[] = [];
  const picture = (name: string, p: IdeaPicture, alt: string) => {
    const en = drawPicture(p, "en"),
      af = drawPicture(p, "af");
    pictures.set(`${name}.svg`, en);
    const lines = [`![${alt}](${PICTURE_FOLDER}/${name}.svg)`];
    if (af !== en) {
      pictures.set(`${name}-af.svg`, af);
      lines.push("", `Afrikaans: ![${alt} (Afrikaans)](${PICTURE_FOLDER}/${name}-af.svg)`);
    }
    return lines;
  };
  const ideaName = (i: Idea) => content.ideas.find((x) => x.code === i)!.name.en;

  out.push(
    "# Grade 6 fractions: the ideas, explanations and idea checks (DRAFT content)",
    "",
    `> Made by \`npm run review:ideas\` from \`${source}\` and \`src/learning/idea-checks.ts\`. Do not edit by hand: change the content file or the code, then run it again.`,
    "",
    `Content status: **${content.status}** (version ${content.version}). Nothing here reaches a child until a qualified Grade 6 Mathematics teacher has approved it, and the Afrikaans has had a first-language review.`,
    "",
    "## Curriculum sources",
    "",
    "The content was checked against these documents (in `docs/sources/`). Where they settle a question, the content follows them; whether the checks are good evidence is still for the teacher.",
    "",
    "| Document | Version | Pages | What it says | Used for |",
    "| -------- | ------- | ----- | ------------ | -------- |",
    ...content.sources.map(
      (x) => `| ${x.document} | ${x.version} | ${x.pages} | ${x.says} | ${x.usedFor.join(", ")} |`,
    ),
    "",
    "## 1. The eight ideas in child language",
    "",
    "| Idea | English | Afrikaans |",
    "| ---- | ------- | --------- |",
    ...content.ideas.map((i) => `| **${i.code}** ${i.name.en} | ${i.child.en} | ${i.child.af} |`),
    "",
    MARK,
    "",
    "## 2. Explanations A and B, idea by idea",
    "",
    "Each explanation is 3 to 5 short screens: one sentence and one picture each. Explanation B is meant to be a genuinely different way of seeing the idea, not explanation A again in other words.",
    "",
  );
  for (const i of content.ideas) {
    out.push(`### ${i.code}. ${i.name.en} (${i.name.af})`, "");
    out.push(`The idea, for the child: ${i.child.en}`, "", `_${i.child.af}_`, "");
    for (const e of ["A", "B"] as const) {
      const ex = i[e];
      out.push(`#### Explanation ${e}: ${ex.approach.en}`, "", `_${ex.approach.af}_`, "");
      if (e === "B") {
        const kind = {
          representation: "a different picture of the same way of thinking",
          strategy: "a different way of working it out",
          both: "a different picture and a different way of thinking",
        }[i.B.differs.kind];
        out.push(`**How B differs from A:** ${kind}. ${i.B.differs.note}`, "");
      }
      ex.screens.forEach((s, n) => {
        out.push(`**Screen ${n + 1}.** ${s.text.en}`, "", `_${s.text.af}_`, "");
        out.push(
          ...picture(`${i.code}-${e}${n + 1}`, s.picture, `${i.code} ${e} screen ${n + 1}`),
          "",
        );
      });
      out.push(
        "Please judge: Is it mathematically correct? Could a Grade 6 learner follow it alone? Does each picture show the idea (not just decorate)? Is the Afrikaans right?" +
          (e === "B" ? " **Is B a genuinely different way in, not A again?**" : ""),
        "",
        MARK,
        "",
      );
    }
  }

  out.push(
    "## 3. Idea checks",
    "",
    "A short question that tests one idea, given after a wrong answer in practice (at most 2 per session). The computer makes the numbers, works out the right answer, and works out what a child missing each idea would most likely answer. Three examples of each kind follow, in both languages.",
    "",
    "_Predicted answers_ show which choice a child missing an idea would most likely tap, and through which mix-up. When two mix-ups land on the same choice, the check cannot tell them apart for those numbers, and Learners does not use it to choose (section 4).",
    "",
  );
  for (const idea of content.ideas.map((x) => x.code)) {
    out.push(`### Checks for ${idea}. ${ideaName(idea)}`, "");
    for (const key of CHECK_KEYS.filter((k) => IDEA_CHECKS[k].idea === idea)) {
      const c = content.checks.find((x) => x.key === key)!;
      out.push(`#### \`${key}\` (${IDEA_CHECKS[key].shown})`, "", `What it tests: ${c.tests}`, "");
      if (IDEA_CHECKS[key].reviewOnly)
        out.push(
          "**Review only.** Shown to the teacher, but not used as evidence or to choose between ideas until its predicted answers have been reviewed.",
          "",
        );
      const rng = seededRng(seedFor(key));
      for (let n = 1; n <= EXAMPLES; n++) {
        const m = makeCheck(key, rng);
        const en = renderCheck(m, content, "en"),
          af = renderCheck(m, content, "af");
        const label = (id: string, lang: "en" | "af") =>
          (lang === "en" ? en : af).choices.find((ch) => ch.id === id)!.label;
        out.push(`Example ${n}.`, "");
        if (m.question.picture)
          out.push(...picture(`${key}-${n}`, m.question.picture, `${key} example ${n}`), "");
        out.push(
          "| | English | Afrikaans |",
          "| --- | --- | --- |",
          `| Question | ${en.prompt} | ${af.prompt} |`,
          `| Choices | ${en.choices.map((ch) => ch.label).join(" · ")} | ${af.choices.map((ch) => ch.label).join(" · ")} |`,
          `| Right answer | ${label(m.correct, "en")} | ${label(m.correct, "af")} |`,
          ...m.predicted.map(
            (p) =>
              `| Missing ${p.idea} (${mixUpNames[p.mixUp] ?? p.mixUp}) | ${p.answer === m.correct ? "the right answer" : label(p.answer, "en")} | ${p.answer === m.correct ? "die regte antwoord" : label(p.answer, "af")} |`,
          ),
          "",
        );
      }
      out.push(
        "Please judge: Does it test the idea it claims to? Could a child who understands get it wrong for another reason, or guess it right too easily?",
        "",
        MARK,
        "",
      );
    }
  }

  // The sweep (plan 5.3).
  let s = 0;
  const rows = separationSweep(() => seededRng(1000 + s++));
  out.push(
    "## 4. How well the checks tell ideas apart (the sweep)",
    "",
    `Each kind of check was made with ${rows[0].of} different sets of numbers. For each set, the computer asked: does a child missing this idea give a wrong answer here (the gap can show)? And for two ideas: do they lead to different choices, so the check can tell them apart?`,
    "",
    "**What this sweep does and does not show.** It tests our own model of children's mistakes, not real children. Each predicted wrong answer is an assumption written by the developer: no teacher has yet confirmed that children who miss an idea really give that answer. So \"200 of 200\" means the numbers never make two predictions collide, not that the check is educationally valid. Numbers that would make a predicted wrong answer equal the right answer, or make two predictions give the same answer, are thrown away and never shown. Where no check is listed for a pair, Learners does not claim to tell those ideas apart: it records the result as unclear and teaches the more basic idea. All thresholds (how many answers, how many days) are provisional until real use and a teacher's review.",
    "",
    "| Check | Own idea can show (sets) | Ideas told apart (sets) |",
    "| ----- | ------------------------ | ----------------------- |",
    ...rows.map(
      (r) =>
        `| \`${r.key}\`${r.reviewOnly ? " (review only)" : ""} | ${r.single.find((x) => x.idea === r.idea)!.sets} of ${r.of} | ${r.pairs.length ? r.pairs.map((p) => `${p.a} and ${p.b}: ${p.sets}`).join("; ") : "-"} |`,
    ),
    "",
    "Pairs of ideas that one mix-up can come from, and the best check for telling them apart:",
    "",
    "| Ideas | Mix-ups that link them | Best check | Sets told apart |",
    "| ----- | ---------------------- | ---------- | --------------- |",
  );
  const pairs = new Map<string, Set<string>>();
  for (const [m, link] of Object.entries(MIX_UP_IDEAS)) {
    const ideas = [...link.main, ...link.also];
    for (let a = 0; a < ideas.length; a++)
      for (let b = a + 1; b < ideas.length; b++) {
        const k = [ideas[a], ideas[b]].sort().join("-");
        pairs.set(k, (pairs.get(k) ?? new Set()).add(mixUpNames[m] ?? m));
      }
  }
  for (const [k, mixUps] of [...pairs].sort()) {
    const [a, b] = k.split("-");
    let best = { key: "", sets: 0 };
    for (const r of rows.filter((x) => !x.reviewOnly))
      for (const p of r.pairs)
        if (((p.a === a && p.b === b) || (p.a === b && p.b === a)) && p.sets > best.sets)
          best = { key: r.key, sets: p.sets };
    out.push(
      `| ${a} and ${b} | ${[...mixUps].join("; ")} | ${best.key ? `\`${best.key}\`` : "**none yet**"} | ${best.key ? `${best.sets} of ${rows[0].of}` : "**Cannot tell apart yet.** Learners says it could not tell which idea and teaches the more basic one."} |`,
    );
  }
  out.push("");

  // Reasons and messages.
  const r = content.reasons;
  out.push(
    '## 5. "How did you work it out?" (Reasoning Capture)',
    "",
    "Asked only in practice, after some wrong answers, at most twice per session. Always with a Skip button. Learners never says whether the reason was right. A reason only decides which idea to check; it never counts as evidence.",
    "",
    "| | English | Afrikaans |",
    "| --- | --- | --- |",
    `| Title | ${r.title.en} | ${r.title.af} |`,
    `| Under the title | ${r.intro.en} | ${r.intro.af} |`,
    `| Skip button | ${r.skip.en} | ${r.skip.af} |`,
    "",
    "The choices shown for each kind of question:",
    "",
  );
  for (const [kind, codes] of Object.entries(r.forKind)) {
    out.push(`**${kind.replace(/_/g, " ")}**`, "", "| English | Afrikaans |", "| --- | --- |");
    for (const code of codes) out.push(`| ${r.words[code]!.en} | ${r.words[code]!.af} |`);
    out.push("");
  }
  // Founder decision 271: the check-up questions flagged "askReason".
  out.push(
    '**Check-ups: "How did you choose your answer?"** (decision 271)',
    "",
    r.checkup.note,
    "",
    "| Question (skill, kind, form) | Choices (English) | Choices (Afrikaans) |",
    "| --- | --- | --- |",
  );
  for (const i of r.checkup.items)
    out.push(
      `| ${i.skill}, ${i.category}, \`${i.generator}\` | ${i.choices.map((c) => r.words[c]!.en).join("<br>")} | ${i.choices.map((c) => r.words[c]!.af).join("<br>")} |`,
    );
  out.push(
    "",
    "- Not flagged after review: `of-whole` (FR6-OF) and `percent-equiv` (FR6-PERCENT): their wrong answers already show the mix-up, so a reason adds little and costs the child time.",
    '- **Teacher review:** the reason "I\'m not sure." sits close to the check-up\'s existing "I\'m not sure yet" button. Is the difference clear to a Grade 6 child, or should one be reworded?',
    "",
  );
  out.push(MARK, "", "## 6. Messages", "", "| When | English | Afrikaans |", "| --- | --- | --- |");
  for (const [k, t] of Object.entries(content.messages)) out.push(`| ${k} | ${t.en} | ${t.af} |`);
  out.push(
    "",
    MARK,
    "",
    "## 7. What parents are told (draft wording)",
    "",
    "From `src/learning/why-wording.ts`. Each message has three separate parts, so a parent can tell what Learners saw from what it thinks may be happening. {child} is the nickname; {days} the number of different days. Case D says the child was unsure or guessed only when that was recorded.",
    "",
    "| Message | Part | English | Afrikaans |",
    "| ------- | ---- | ------- | --------- |",
    ...Object.entries(WHY_WORDS).flatMap(([key, w]) =>
      (["saw", "think", "next"] as const).map(
        (part) => `| ${key} | ${PART[part]} | ${w[part].en} | ${w[part].af} |`,
      ),
    ),
    "",
    MARK,
    "",
  );
  return { markdown: out.join("\n"), pictures };
}
