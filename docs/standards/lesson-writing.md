# Writing reusable lessons (shared by every agent)

Status: working standard, 1 January 2027 (FD-0127, FD-0129). It adds to
[educational-standards.md](educational-standards.md), which stays first. It is built from the independent checks of the English,
Afrikaans and other-subject lessons. All lessons stay drafts until a teacher or first-language reader has looked at them.

A lesson belongs to a **kind** of question, so one sentence reaches many questions. A small mistake is repeated in all of them.

## 1. No question is lost

- The question bank is not cut to fit a lesson. If a lesson does not fit a sound question, **correct the lesson or the link**: a narrower
  kind, a second kind, or a few fitting lines.
- If a question only needs a fact, the hint, the explained answer and later practice are the right teaching. Say so; do not invent a lesson.
- If nothing honest fits yet, list the question by id, with the reason and the plan, in the content report (section 7). Never drop it quietly.
- A question that is wrong, ambiguous or wrongly marked is never edited in place. It retires and a new question on the **same objective**
  replaces it ([deployment-safety.md](../deployment-safety.md), section 3). Old answers and marks stay as they were.

## 2. Accurate

- Write no rule as always true unless it is. "Often", "mostly" or a named exception is better than a neat rule that fails on _have_ or _horse_.
- A card that is called wrong must really be wrong. "Every day she brushed her teeth" is good English.
- Check facts of science, place and history like any answer key.
- Do not use a sound test where the sounds are the same (_w_ and _wh_; Afrikaans _v_ and _f_). Use a looking test.
- Terms come from CAPS and, in Afrikaans, the KABV. Never invent a requirement.

## 3. Effective for every linked question

- **Walk it through.** Take the lesson literally, step by step, through **every** linked question and **every** wrong option. Would a child who
  does exactly what it says reach the right answer, and only that one? Most faults were found here, above all in the last step.
- The **last step** ("Now you") sends the child back to their own question with something to **do**. It must test understanding: not a repeat of
  the example, and not solvable by copying a word, a place or a pattern.
- The example, the board, the cards and the replies never show the child's own answer. Check every format: choose, order, match, true or false.
- The **second way** is really different: another picture, action or line of thinking. Other words for the same steps are not a second way.
- If one kind holds questions that need different thinking, split it into named sides. A later check asks a question of the same side. If there
  is none, we do not know yet: that is never a failure of the child.

## 4. Right for the age

- At most 16 words a sentence in Grades 1 to 3 and 20 in Grades 4 to 7; board lines at most 60 characters; every step fits a small phone.
- One idea a step. Ask positive questions: "Did it never live?" has two possible answers.
- First Additional Language: a child cannot rely on "what sounds right". Give something to see, do or compare.
- Afrikaans is written as Afrikaans and read aloud, not translated from English.

## 5. Respectful and safe

- No reply calls a child wrong, weak, slow or lazy.
- A name does not tell a gender. If _he_ or _she_ matters, the sentence must say so ("my brother").
- No judgement about food, homes, work, money, families or how people clean, cook or live.
- No questions or conclusions about belief, character or personality (FD-0124).
- Never suggest something unsafe: throwing, tasting, strangers' water, gas, fire, looking at the sun, or cleaners and ash that can burn skin.
  If a grown-up is needed, say so. Do not ask a child to act out something hurtful.

## 6. Checks before it joins

1. The author's tests: fit, limits, answer never shown, and a named test for every fault found.
2. An independent reader who did not write it walks every linked question through both ways. Writers never review their own work.
3. Corrections go back to the same reader.
4. A teacher or first-language reader: a separate, later record. Never claimed before it happened.

## 7. Before and after

Every combined update carries a content report (`scripts/review/content-report.ts`, stored in `docs/review/content/`). Losses come
first, listed by id for each subject, grade and objective. A gain elsewhere never hides a loss.

```
npx tsx --tsconfig tsconfig.json scripts/review/content-snapshot.ts after.json --name "the new version"
npx tsx --tsconfig tsconfig.json scripts/review/content-report.ts before.json after.json --out report.md --check
```

For the older version, copy `content-snapshot.ts` into a copy of that version and run it there. `--check` fails on a loss that is not
written down in `docs/review/content/reductions.json`. Questions somebody doubts are shown apart, as at risk. The shared skill step (off)
leaves doubted questions out of its checks, so for that step they count as missing.
