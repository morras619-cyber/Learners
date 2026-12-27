# Common rules for tonight's builders (read fully)

Why: the founder tested the app and said: "I feel severely overwhelmed with all the text", help is "generic/AI-sounding/not teaching". New directive: never restate the question, reveal the answer, or say WHAT without HOW or WHY. Help is progressive (what, why, how, how to check, now you). The child takes part, not just reads. A fresh example, never the child's own answer. A genuinely different second way. Real pictures and objects a child can move, not a mascot beside a paragraph. English and Afrikaans equal. "Do not mass-produce hundreds of inadequate explanations."

Read first: docs/standards/educational-standards.md, docs/standards/child-centred-teaching.md, docs/review/practice-help-audit.md, src/practice/how-to/*, src/i18n/how-to-*.ts, src/practice/show-me-how.ts, src/components/kids/Tutor.tsx.

Hard limits
- Never change data/, prisma/, or any file in /tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/seedfiles.txt (includes src/practice/tutor.ts, session.ts, templates.ts). Content version must stay 2d31c570…: `npx tsx -e 'import {contentFingerprint} from "./scripts/db/content-fingerprint"; contentFingerprint(process.cwd(),{isProduction:false}).then(x=>console.log(x))'`
- Frozen: src/i18n/en.ts, af.ts, dx-en.ts, maths-af.ts, src/learning/brain.ts, pinned mobile files. `npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts` must say 51 files match. mobile/pizzaShopPreviewPayload.json stays {"html":null}.
- No change to marking, evidence, thresholds or what counts as independent. Everything done inside help is help: the answer afterwards stays "supported". Nothing a child does inside an example is stored or marked, and a wrong tap inside an example gets a kind, useful reply that explains, never a score.
- Draft content shows only where drafts are allowed (existing `drafts` option); off = exactly as before.
- No new packages, no paid services, no audio, no new visual identity (docs/design/visual-direction.md; reuse approved assets and existing Visual/Scene kinds).
- Afrikaans: written as good Afrikaans, not translated word by word; use KABV terms already in the repo.
- Short: about 6-14 words a bubble, one idea a step, at most 7 steps (fewer for Grades 1-3). 48px targets, reduced motion respected, keyboard and screen reader words for each picture. No scrolling on 390x664.
- Code computes every number.
- Work only in your own worktree. No push. No git stash. Don't stop others' programs. Tests: focused ones only (`npx vitest run --project unit <files>`), eslint, prettier, tsc on what you changed. Never skip or weaken a test.
- LOOK at real rendered pictures of your work on a phone size (390x664, deviceScaleFactor 1). The earlier author's method for pictures is in the shots scripts under the scratchpad (ls /tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/*.mjs *.cjs *.ts *.sh; `ls -t`). Only one person at a time may run a full `next build` (check `pgrep -f "next build"`); prefer `next dev` on your own port with your own database.
- Memory is tight (16 GB shared) and disk has about 6 GB: clean up what you make.
- Commit on your branch; message ends with the content of /tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/tr.txt.
- Everything is DRAFT and AI-checked only; never claim a teacher or child confirmed it. You will be reviewed by someone else.
- Report at the end, short: what a child now experiences, what is covered (counts by grade/subject/language), test results, picture paths, limits, mistakes.
