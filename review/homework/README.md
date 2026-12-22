# Homework Helper · HH1–HH3

**Start with the [Claude handover and iPhone failures](CLAUDE-HANDOVER.md).** The latest real stacked-fraction test failed after the synthetic checks passed. Handwriting remains experimental.

Isolated founder preview for printed maths. No production imports, routes, experimental activation, billing, database, evidence or marking. Use adult-supervised synthetic pages without personal information. Do not onboard children or bypass consent. Rollback means stop the preview and discard the local HTML.

## Run
From review/homework on wraggies-v3-mobile with Node 22 or later

```sh
npm ci --ignore-scripts --no-audit --no-fund
node build.mjs
node rules.test.mjs
node preview.mjs
```

Open http://localhost:3000/ on that computer or the authenticated Cloud HTTP preview for port 3000. Restrict access to the owner. The server binds all interfaces and provides no authentication of its own. For standalone review open dist/Homework.html in a modern browser, with no server required. A file previewer that disables scripts will not run the demo. If the Cloud computer goes to sleep restart the server when necessary. No runtime download after initial page load. Only the build needs npm access. The 14 MB file embeds both language models, Wasm, local art and Fredoka. Rebuild instead of committing a duplicate binary.

1. Switch EN/AF before scanning. My teacher picks one of the ten G3 portraits for this session.
2. Take a photo or choose a printed page. Rotate, or drag a box around the questions. Read questions starts real OCR. Use Full page to clear a crop before recognition.
3. Pick a line, check it against the original, type corrections or use the symbol keys. Remove numbering when a decimal is ambiguous. Use Add a missed question for segmentation errors. Confirm to see the proposed task type. Clear and start over releases the session.

## Boundaries for Claude

- Base f17472b59f76c5043819d622740b753e04fd5743. Scope follows docs/specs/wraggies-homework-intelligence-engine.md and founder HH1–3 direction. Charter b3752ce, especially CPA2–5, child privacy, assisted evidence and release gates. Compared read-only with unified candidate e5a86ae9d5d4a9a86cc369bda0e19c7cea8f4251. No cross-branch merge.
- HH1. rules.mjs returns null or a local task type, string operands, optional decimal flag and optional proposed skill key. Only four fraction candidates have CRA6 references. Never manufacture an ID from a topic label. Do not infer grade, term, curriculum eligibility, difficulty, diagnosis or mastery. Resolve future routing through the authoritative registry with actual grade, objective and version. Never persist this object's inputs.
- HH2. app.js uses browser camera/file controls and an in-memory canvas limited to 2300 px on the long edge. preprocess.js downsizes to 2100 plus margin, normalises local contrast and estimates roll up to six degrees. worker.js uses Tesseract LSTM in a disposable Web Worker. English first plus Afrikaans for AF. Word boxes and ink contours separate some question markers and distinguish some division dots from intersections. Review low-confidence words, spacing repairs and changed operators. A score is never evidence of correct interpretation. Every selection needs confirmation.
- HH3. segment groups TSV words, splits simple numbered columns and joins some wrapped lines. interpret recognises two operands, basic operators, decimals, simple inline proper fractions and a narrow equal-group word pattern. Ambiguous separators, incomplete expressions, standalone slash division, unrelated denominators and unsupported tasks can abstain. No generated solutions. OCR can still misread a valid-looking expression. Never auto-confirm.
- Later HH4/5 needs separately approved exact verification and reviewed alternate examples. Use the existing Brain, MTL frame authority, TeachingScene envelope and Models. Do not feed raw OCR into a lesson or independent evidence. Preserve original task for the learner, keep help assisted, no answer or key in visible, accessible or telemetry fields. No independent assessment integration. The preview uses founder artwork with a small reduced-motion-aware idle effect. Full A1 gestures and personalised account state are outside this slice.
- Photos and text stay in tab memory, including the original raster while comparing or recropping. No forms, trackers, storage, image endpoints, cloud inference or external assets. CSP denies network connections. Workers terminate on completion, failure, timeout or cancellation. Clear, pagehide or ten minutes of inactivity release references and reset canvas and text. Background tabs can defer timers. JS cannot certify memory erasure, control OS photo libraries, third-party keyboards, browser extensions, browser translation or device backups. The source photo on the device is untouched. Require existing adult consent, device privacy checks and legal review before any child use.
- Engine and tessdata are Apache 2.0, data wrappers MIT. See NOTICE.txt, lockfile, embedded notices and https://github.com/tesseract-ocr/tessdata_fast. Commercial use permitted subject to licence terms. Recheck distribution notices and transitive native licences before release. No metered API. Separate local glyph inspection avoids introducing a second maths engine. Handwriting, stacked fractions, vertical workings, diagrams, curved pages, heavy perspective and general word problems remain unsupported. Next research should isolate symbol regions and test local layout parsing before considering larger on-device models.

## Evidence

Run python3 verify.py with Playwright and /usr/bin/chromium. Existing fixtures are reused, missing JPEGs regenerated using canvas. Run node registry.test.mjs with the pinned candidate object available locally (git fetch origin wraggies-unified-candidate if needed). No DB tests required for this isolated static directory. No production CI or device certification implied.

- Simulated. Six development and four additional synthetic JPEGs, five English and five Afrikaans. Requested Arial, Georgia, Times New Roman and Verdana with system fallback, light gradient, roll up to four degrees, wrapped and two-column questions. See results.json for actual output. The bank informed tuning and is not independent evidence. Three arithmetic prompts use simple bilingual equal-group wording. One diagram instruction is unsupported.
- Code-verified. 385/387 normalised character score by edit distance, whitespace ignored and multiplication x and minus normalised. 25/27 exact ordered calculation expressions after stripping separated numbering. 10/10 correct per-page question counts, 31 expected questions. Counts alone cannot certify boundaries. AF-5 fused the first marker to 46. EN-8 introduced a percent sign. Review those failures manually. Task labels in the JSON are parser outputs, not a human ground truth.
- 14/14 supported parser checks, 20/20 unsupported or ambiguous checks abstained. 4/4 proposed fraction keys independently compared with the pinned registry. These are identity checks, not approval or curriculum coverage. Two UI checks for answer suppression, one corrected question and one Afrikaans fraction. No solver, educational guidance, marking or learning outcome tested. Guidance correctness remains unmeasured until HH4/5.
- Chromium offline before navigation with document bytes supplied locally by Playwright. No subsequent request observed during scan, correction, selection and cancellation. Browser policy blocked direct file navigation in this harness. Static HTTP GET returned the exact same bytes, POST returned 404. Home, teacher picker and manual editor checked at six viewport sizes in two languages for width and 48 px controls. Verify Safari camera, HEIC decoding, offline file launch, memory limits, safe areas, real lighting, larger text and screen readers on physical devices. Requires independent QA, teacher and bilingual review before wider use.

## Scan recovery update

The ten-page metrics above describe raw OCR. Before displaying suggestions, the app now joins only lines that complete a supported task and filters unsupported text and suspect numbering. A minority of low-confidence matches among unrelated lines triggers recovery. The printed bank displays 28 of 31 lines, withholding both failed expressions and an unsupported drawing instruction. A withheld question can be typed manually or rescanned. This conservative rule may miss real questions and cannot reliably detect handwriting or distinguish all ranges from subtraction. A matched pattern is still only a candidate.

Two additional synthetic ingredient lists (EN and AF) exercise the actual offline worker and the recovery path in verify.py. Both retain the photo in memory for manual entry or cropping until cleared or expired. No private images are included. These tests do not establish handwriting support.

## Experimental single-line handwriting review

Choose a photo, drag around one horizontal expression with separated digits, then use Read handwriting / Lees handskrif. Compare the editable draft with the image, correct mistakes or crop again. The experimental pencil.js path uses the local greyscale and tilt correction, connected ink components and distance matching to original per-glyph strokes. It does not use a cloud service, a stored expression or a trained handwriting model. A square requires correction. Even a complete draft may be wrong. Never infer a missing symbol or automatically advance to marking. Typed and printed whole-number expressions with two to seven operations now preserve their ordered operands and operators for review only. There is no new skill, solution or marking route.

Run python3 pencil_test.py with the same prerequisites as verify.py. Six synthetic handwritten-style sums rendered separately from the templates matched in offline Chromium, including recropping the first sum and blocking unresolved squares. These are development checks only. Actual phone photos have not been verified. Shadows, faint strokes, touching symbols, decimal points, small marks and slant can cause omissions or substitutions. Use whole numbers only. Multiple lines, prose, handwriting in general, vertical methods and handwritten fractions remain unsupported.

### Edge and digit correction review

A second development set adds four synthetic cases with a broken sheet edge and curved five. The reader checks for aligned stroke extensions near the margin and tests for two substantial enclosed spaces before returning 8. Neither check guarantees recognition on real photos. Watch for open loops, noise forming false loops, and cropped genuine ones. On the handwritten draft tap a character to replace or remove it. Use keyboard to insert missing text. Confirm only after comparing the photo. The ten synthetic scans passed in Chromium, including a genuine leading 1 and the manual correction path. No original phone image was tested or retained.

### Stacked fractions on ruled paper

Read handwriting now checks for two side-by-side, single-digit stacked fractions before trying the single-line reader. Crop around the complete pair including both fraction bars. The experimental path suppresses some red rules, filters sparse noise, finds two horizontal bars and inspects ink independently above and below each. It can still misread touching digits, dark rulings, extra marks, uneven lighting or rotation. Learners must confirm. Tap a numerator, denominator or sign to replace it. If the scan fails, Enter two fractions opens five blank slots without preselecting the operation.

For addition and subtraction, the UI can describe a confirmed operation even when no CRA6 candidate exists. The proposed skill mapping and its restrictions are unchanged. No result or marking is generated. Run python3 stacked_test.py after building. It checks five synthetic scans, including red ruling, rotation, the two locales, symbol replacement and an unresolved slot. This is development evidence only. Handwritten multi-digit fractions, general worksheets and physical device accuracy remain unverified.
