# Wraggies Homework Helper | Claude handover

**Founder decision — recognition is unreliable on iPhone. Keep this prototype isolated.** The latest test of handwritten **2/4 + 3/6** on ruled paper produced **□ + 5**. Both fraction structures disappeared. Manual correction alone does not meet the goal. Start here before adding teaching or expanding coverage.

Source baseline on `wraggies-v3-mobile` is `4cf0567bc928bba0bc4a9b0580cd7cdb7d09bb45`. Work in [review/homework](README.md). This is an isolated browser experiment. It has no production or Expo integration. Read the [Homework Intelligence specification](../../docs/specs/wraggies-homework-intelligence-engine.md) with this report. This handover records observations from founder screenshots without publishing photos, identifiers or private preview links. We have no original camera files for exact reproduction.

## What happened on the phone

| Input and observed behaviour | Changes already tried | Remaining risk |
|---|---|---|
| Handwritten waffle recipe, measurements, drawings, glare and ruled lines. The first build offered gibberish and merged paragraphs as questions. There was no explicit maths task. | Filter candidates before displaying them, join lines only when supported, offer a smaller crop or typing. Two synthetic ingredient lists exercise recovery. | Quantities and ranges alone do not establish a task. General handwriting and recipe interpretation are unsupported. Never invent a question. |
| Single line `30 × 10 + 5 =`. Initially rejected, then shown as `130 × 10 + 8 =`. | Added local handwriting recognition and multi-operation review. Recreated broken paper edges and curved fives synthetically. Checked edge continuation and two loops for 8. Added single-symbol replacement and deletion. | The extra 1 and substituted 8 are plausible errors that syntax checks miss. Retest real photos including genuine leading ones. The suspected causes remain unconfirmed. |
| Two handwritten fractions on blue-grey paper with red ruling through the bars. Initially “I couldn’t read this reliably”. After the stacked patch, “Check every symbol” with three flat chips `□ + 5`. | Added a stacked reader, red-line suppression, a five-slot editor and manual entry from recovery. Five synthetic scans passed. | The latest founder result still loses four digit positions and both bars. A square blocks confirmation but leaves the wrong kind of editor. Treat as a release blocker. |

## First debugging session

1. Recreate the last case with adult-written examples on real ruled sheets. Place the bars on, above and across the rules. Try full-page and tight crops, different writers, red and blue lines, pencil and pen, tilt and shadows. Include unfamiliar operands and operators. Keep clean single-line controls. Do not tune against one sum.
2. Trace [app.js](app.js) from `readPencil()` through `prepare(true)` and `stacked(sample) || pencil(sample) || pencil(sample, 190)`. [stacked.js](stacked.js) needs three column spans and suitable bars with ink above and below. Ruling removal, joined strokes, noise or tilt could defeat this. [pencil.js](pencil.js) works in a single height band and can drop or combine vertically separated ink. A failed stacked read followed by a nonempty flat read fits the screenshot. We have no trace proving which check failed.
3. Check the editor dispatch too. `pairPattern` expects `digit/digit op digit/digit` with spaces, single digits or unknown squares. A nonempty flat draft bypasses the manual fraction option in `unclear()`. Inspect preprocessing, ink masks, column spans, bar positions, assigned boxes, rejected ink and reader choice in a temporary on-device debug view. No image dumps, text logs, remote analytics or automatic saves.
4. Separate **layout** from **symbol confidence**. Return structured outcomes for stacked, ambiguous, independently verified single-line and unreadable input. When vertical structure is plausible, never silently flatten it. Preserve both bars and four digit slots plus the operator. Leave uncertain slots blank. Offer “Enter two fractions” from any draft, alongside keyboard, crop and retake. Avoid defaulting to addition. Keep a direct way back to the source image.
5. Require explicit review even for complete drafts. Reject unresolved slots and invalid denominators. Keep the original operands, order and notation. Do not simplify, calculate or infer a missing value. A valid expression can still be a wrong transcription.

**Acceptance gate for the next review.** On fresh real iPhone captures, record exact recognition separately from safe recovery. For the reported pair, exact means the original four digits in their correct slots with + between them. A five-slot draft with unknowns or an honest request to recrop counts as recovery only. A flat candidate for a stacked pair fails. Include valid leading 1, 5 versus 8, incomplete bars, unsupported layouts and unrelated prose. Report failures as well as successes. Require independent device review and founder acceptance before representing handwriting as supported.

## What exists and where

| Baseline commit | Scope |
|---|---|
| 21acc75 | HH1–HH3 bilingual offline browser, camera/file input, rotate/crop, printed OCR, question review, parser, synthetic bank |
| 90b1b7d | Low-confidence filtering and recovery with photo retained temporarily for correction |
| 92e262e | Experimental single-line glyph reader and ordered multi-operation drafts |
| dece930 | Sheet-edge and loop checks, per-symbol correction |
| 4cf0567 | Experimental stacked pairs on ruled paper and fraction editing |

- [index.html](index.html) and [app.js](app.js) own the EN/AF interaction. Choose a teacher and language, capture or select a page, rotate/crop, read, select a question, compare and correct, confirm and inspect the proposed task. Add a missed question manually. Clear the session afterwards. The preview stops at task identification.
- [build.mjs](build.mjs), [NOTICE.txt](NOTICE.txt), [preprocess.js](preprocess.js) and [worker.js](worker.js) cover bundling, licences, preprocessing and local printed OCR. Tesseract.js core 6.1.2 WebAssembly and bundled English/Afrikaans trained data run locally. Handwriting uses geometric rules and stroke templates. There is no trained general handwriting recogniser. Check code and model redistribution terms separately for any replacement.
- [rules.mjs](rules.mjs) separates candidate segmentation and deterministic interpretation. Review printed numbers, operators, decimal commas/points, inline fractions, numbering, multiple questions and limited bilingual word patterns. Multi-operation whole-number drafts are review only. Ambiguous numbering, line wrapping and unsupported tasks can cause omissions. A parser match cannot certify OCR.
- Preserve the approved home, G2 classroom and wood/teal board, G3 personal teachers, G4 programmable objects and five responsive formats. This preview uses session-selected portraits with CSS breathing and reduced motion. Full living poses, saved learner preferences and native teaching are pending. Reuse the existing ten mascots and approved animation assets. Keep the source and editor visible, with large targets and accessible labels for individual numerator, denominator and operation slots.

## Rebuild and check

Use Node 22+, Python 3 with the dependencies imported by the test scripts, Playwright and Chromium at /usr/bin/chromium. Run from the repository root on the review branch. The registry test needs the pinned candidate Git object locally. Fetch its branch read-only if missing. Do not merge it.

```sh
cd review/homework
npm ci --ignore-scripts --no-audit --no-fund
node build.mjs
node rules.test.mjs
node registry.test.mjs
python3 verify.py
python3 pencil_test.py
python3 stacked_test.py
node preview.mjs
```

The generated, ignored dist/Homework.html is about 14 MB and embeds the runtime, language data, fonts and art. Open it in a script-capable browser for standalone testing. iPhone Files preview may disable JavaScript. For Safari use the owner-only Cloud HTTP preview on port 3000. [preview.mjs](preview.mjs) binds all interfaces without its own authentication. Keep it behind private access. Restart after rebuilding because it reads the HTML at startup. Verify the active preview points to the rebuilt file before comparing results. Stop the server to end review. No deployment required.

## Evidence and missing evidence

Prior development results from [README](README.md), [results.json](results.json) and the synthetic suites follow. These figures do not estimate accuracy on children's homework.

- Printed synthetic EN/AF bank, ten pages. Raw normalised character score 385/387, exact ordered expressions 25/27, expected counts on 10/10 pages. AF-5 fused numbering with 46 and EN-8 introduced a percent sign. After filtering, 28/31 rows displayed. Counts cannot prove correct segmentation.
- Parser fixtures passed 14 supported and 20 rejection cases. Four proposed registry keys matched. Two synthetic ingredient pages exercised recovery. Ten synthetic single-line scans and five synthetic stacked scans passed. The phone failures above take precedence for readiness.
- Offline Chromium observed no subsequent requests in the tested workflow. Two UI checks covered answer suppression. Six viewport sizes in both languages covered selected screens. This leaves Safari camera/HEIC, memory pressure, safe areas, rotation, large text, screen readers, offline relaunch and device network inspection outstanding.
- Track exact expression accuracy including layout, digit/operator substitutions, missed and spurious questions, boundary precision/recall, false acceptance, abstention, correction effort, skill accuracy on verified text and end-to-end skill accuracy separately. Split by language, writer, device and lighting. Keep held-out samples. Record aggregate results only for device trials. Guidance correctness and learner outcomes are unmeasured. Require bilingual educator review and answer-leakage tests before enabling guidance.

## Integration contract and sequence

Claude owns implementation. Compare against current unified work before wiring anything. Historical read-only reference on wraggies-unified-candidate was `e5a86ae9d5d4a9a86cc369bda0e19c7cea8f4251`. Inspect src/learning/brain.ts, mobile/teaching/{TeachingScene.js,Models.js,PracticeDesk.js,envelope.cjs} and data/curriculum/learning-skills/fractions-pilot.json there. Replace temporary pinned comparisons with the shared approved registry during authorised consolidation.

The CRA6 pilot only checked four **proposed** suffixes under `maths.fractions.` — `add_subtract_same_denominator`, `add_subtract_related_denominators`, `unit_fraction_of_whole_number` and `fraction_of_whole_number`. Keep permanent difficulty IDs, curriculum skill IDs, grade/term, canonical questions and lesson revisions distinct. For 4 and 6 neither denominator divides the other. The current related-denominator rule abstains. A generic fraction-addition label from showTask() does not authorise a skill or lesson. Never force a nearest match.

1. Stabilise HH1–HH3 capture, segmentation, confirmation and transparent abstention first. Limit experimental HH8 work to well-tested layouts. Investigate vertical calculations, multi-digit fractions, diagrams and general handwriting separately. Evaluate only commercially permitted offline options with device benchmarks.
2. HH4–HH5 should reuse shared deterministic maths, exact arithmetic and verified intermediate-step checks. The Brain owns assessment. MTL supplies teaching via Look–Why–Do–Check and existing TeachingScene. The child attempts each step, receives targeted feedback, sees a **different** example if necessary and completes the original independently. Never expose its answer, future scripted frames or private keys through hints, accessibility text or client payloads. No unrestricted chat, parallel marking, progress store or assisted mastery credit. Keep independent assessment free of cues.
3. Expand HH6 bilingual coverage and HH7 subjects only with approved content. Run HH9 accuracy/privacy checks throughout. HH10 parent reporting requires separate authorisation and existing consent and reporting infrastructure.

**Hard limits.** No paid services, cloud inference, external recognition, per-photo fees, subscriptions or new infrastructure. Keep photos and text on-device and out of databases, analytics, training, GitHub and support logs. Use non-identifying synthetic test material. Preserve parental consent and child privacy. Verify worker shutdown and release of temporary references on clear, page exit and ten-minute inactivity. Browser cleanup cannot guarantee physical erasure or control the original in Photos or third-party keyboards. No real learner onboarding, production changes, deployments, merges, Neon changes or migrations are authorised.
