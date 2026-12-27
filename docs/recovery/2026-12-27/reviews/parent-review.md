Agent: parent-experience reviewer
Task: independent review of ux-calm-parent (d4dfd93)
Method: AI check only. I looked at 21 after-pictures: 18 phone (EN and AF; well, early, attention) and 2 computer screens in composites, plus 1 single. I read the diff and the data code, and compared the before/after word counts. The 46 unit tests in the touched folders pass. I did not run `npm run ci` or e2e. No files changed in the worktree.

# Verdict: ACCEPT WITH CHANGES

The direction is right. English phone words fell from 923 to 408 on home, 268 to 186 on g6-well progress, and 1007 to 112 on g6-attention learning. The "not enough yet" states are honest, and I found no fabricated graph.

Fix H1 and H2 before merge. M1 to M7 should go in the same pass, because they decide whether the first screen answers the parent's questions.

Paths below: P = `/home/user/wt-ux-parent/src/app/account/children/[childId]`, D = `/home/user/wt-ux-parent/src/dashboard`, H = `/home/user/wt-ux-parent/src/app/account/page.tsx`.

## HIGH

**H1. The most important sentence is wrong for some requests.** FAIL, fix + test.
- `P/progress/calm-words.ts:28` and `:61` say "Please help a little with: Adding and subtracting fractions."
- For Marike, the page behind it says: "Could you have a short chat with Marike's teacher...? Wraggies has done what it can on this for now. You don't need to teach the lesson yourself." The short line sends the parent to do the one thing they are told not to do.
- There are two kinds of request: `box.update.request` (talk to the teacher) and `box.view.parentAsked` (try together).
- Change:
  - `D/parent-progress.ts`, `requests()`: add `teacher: true` to the asked item when `box.update?.request` exists, and add `teacher?: true` to the type (`kind: "asked"`, about line 138).
  - `shortYou`, `calm-words.ts:91`: when `teacher` is set, EN "Please have a short chat with {n}'s teacher about: {x}." AF "Gesels asseblief kortliks met {n} se onderwyser oor: {x}."
  - Keep the present line for the try-together kind.
  - `youText` / `you.asked` in `progress-words.ts:111` and `:236` has the same fault.
- Test: for both kinds, the short line and the learning page ask for the same action.

**H2. A consequence is hidden behind a fold.** FAIL, fix.
- "Set up this device for my children" logs the parent out and shows all the children on that device. With the switch on, that text is only inside "How does this work?" (H, the `calm.howPhones` Fold; the plain `t.setUpHow` line is removed).
- Change: keep one visible line under that button. EN "For a shared device. You will be logged out here." AF "Vir 'n gedeelde toestel. U word hier uitgeteken." The rest can stay folded.
- Test: this line is visible without opening the fold.

## MEDIUM

**M1. "Must I do anything?" is not answered on most cards.** Fix.
- "If you like, ask Zinzi to show you an example..." reads like homework. Only cards with nothing to suggest say "You do not need to do anything now."
- Change `YouLine` (`P/progress/ProgressParts.tsx:326`):
  - On home, when `!asksParent`, always show only `w.you.nothing`.
  - On progress, show "You do not need to do anything now." first and the idea after it in smaller text.
  - Exception: for `kind: "chat"`, keep the chat line. OQ327 forbids "nothing to do" there (`D/parent-progress.ts`, `youCan`).
- A real request and an idea also share the heading "What you can do". For urgent ones use EN "We need your help" / AF "Ons het u hulp nodig" (`WhatYouCanDo`, `ProgressParts.tsx:372`).

**M2. On home, a child who needs the parent can sit below the fold.** Fix + test.
- Marike is third.
- Sort `asksParent` children first at `H:183`, keeping the existing order otherwise.

**M3. Bars can be misread.** Fix.
- *Answer bars:* widths match the numbers (60/140 is drawn as 43%).
- *Status bars:* `min-w-10` (`ProgressParts.tsx:64`) stretches small parts. Zinzi's 8 of 11 looks like about 60% on a phone and should be 73%. The error is on the cautious side and the numbers are printed. Remove it by drawing equal squares or segments, one per topic or skill.
- *Every bar is full width:* 2 topics out of 53 look like a complete subject. The progress page says "2 of 53 topics practised"; home says nothing. On home add EN "Practised so far: 11 topics and skills" / AF "Tot dusver geoefen: 11 onderwerpe en vaardighede" under the bar.
- *Mixed units:* the Maths bar counts fraction skills plus topics (8 parts beside "3 of 19 topics"). The footnote helps, but move it directly under that bar.

**M4. "Alone: 60 of 140 right" beside "Needs more teaching".** True, but unexplained. Fix.
- The answer bar adds every subject and all time. The status comes from recent practice of each part, over more than one session. The two should not look like cause and effect.
- Mia is worse: "We don't know yet" next to "30 of 50 right alone". The reason is only inside "About these numbers".
- Change:
  - `ProgressOverview.tsx:246`: subheading "All answers so far" / "Alle antwoorde tot nou", plus one line "Not a school mark." / "Nie 'n skoolpunt nie."
  - `ProgressOverview.tsx:331`: under the "unknown" row show `o.few` ("We need more answers alone, on more than one day.").
  - `AnswerBars` (`ProgressParts.tsx:118`): on the overview, leave out the "With help: no answers" row when it is 0.

**M5. "Last active" is gone everywhere with the switch on.** Fix.
- `H:206` was its only use. Weekly session counts can stay off home; they are in the week page's fold.
- The date matters for truth: "Where things stand now" may rest on work from weeks ago.
- Change `H:194`: with `intelligentHome`, make the subline "Grade 6 · Last active: today", using `formatLastActive(c.lastActiveAt, ...)`. Drop the language name to make room.

**M6. The test columns invite the comparison we then forbid.** Fix.
- Three columns side by side (11, 15, 13) with "do not compare the marks" underneath (`ProgressOverview.tsx:139-145`).
- On the dashboard show only the latest final test, as one line with one horizontal bar, plus "See all practice tests". The line `notCompared` can then go. Keep the "for you to check" link.

**M7. The same skill has different names on linked pages.** Fix, wording to teacher-review.
- "Needs more teaching" becomes "Getting it" on the learning page. "Can do alone" becomes "Remembers it", and the chart says "Still knows it".
- This existed before, but one-line rows make it plain.
- At minimum, use "Remembers it" / "Onthou dit" for both `overview-words.ts:10` and `:67` and `calm-words.ts:37` and `:70`.
- On the learning rows, add the "Needs more teaching" word where that flag is set (`LearningView.tsx:181-200`).

**M8. The learning page puts the request third in the list, above a skill it does not name in a heading.** Fix.
- `LearningView.tsx:182`: move all `RequestFirst` boxes above the first topic (before line 274).

## LOW

**L1. Touch targets under 48px.** Fix.
- `ProgressOverview.tsx:148`, `:153`, `:231` use `min-h-8` (32px). `:343` uses `min-h-6` (24px).
- Use `min-h-12` for the first three. Line 148 is a real request to the parent. Make the whole group row the link instead of "+6 more".

**L2. Folds.** Fix.
- `Fold.tsx:24` underlines the arrow too. Put `underline` on the title span only.
- "What do these words mean?" and "How we decide" still use the browser's own triangle, so there are two styles on one page. Use `Fold` for both.

**L3. Capitals and dates.** Fix.
- `P/page.tsx:310` prints "COMMON FRACTIONS": use `displayTitle(c.title)`.
- English shows "04 Dec", Afrikaans "4 Des": use a numeric day in `pageWords("en").date`.

**L4. Curriculum jargon.** Teacher-review.
- "Calculations (context-free)" and "Counting - integrated with number patterns and mental maths" mean nothing to a parent.
- They also stand in English on the Afrikaans page, so EN and AF are not equal there. This needs content data, not code.

**L5. Afrikaans.** Teacher-review by a first-language reader.
- "wat hulle geleer het" for one child (`calm-words.ts:64`): suggest "vra {n} wat nuut geleer is".
- "self gewys" and "alleen gewys" are mixed: choose one.
- "Op pad" as a status is vague: consider "Kom reg".
- "Toets-jouself" says "jou" while the page says "u". The homework page also uses "jou" while every other page uses "u".

**L6. Homework fold.** Fix.
- "It tells you nothing about how the homework went" is now under "More". A parent will look for that. Show it as a third visible bullet, or rename the fold "What else it does not do". Nothing needed for safety is lost.

**What passed**
- No percentages or banned words in the new text.
- Consent, withdrawal, export, delete, locked PIN and the prototype banner all stay visible.
- Colour is never alone (sign, number and words).
- Heading order is sound.
- Folds are native `<details>`, so they should work by keyboard.
- White on green and blue, and dark on amber, look sufficient. I judged contrast from the colour classes and did not measure it.

## Five-second test (phone)

| Question | Progress page | Home |
|---|---|---|
| How is my child? | Yes. The bar and key are clear. | Partly. The key must be learnt first. |
| What is Wraggies doing? | Yes ("Next:"), but near or below the fold. | Missing. |
| Must I act? | Yes when asked; unclear otherwise (M1). | Same. |

## Three improvements with the most effect (existing data only)

1. **One plain answer at the top of each child's card and page**, before bars and filters, built from the groups, `p.next` and `p.youCan`. Example: "8 things Zinzi can do alone. 1 needs more teaching. / Next: a short check-up on Common fractions. / You do not need to do anything now." Counts only, no verdict. Put `<NextLine p={p} />` on home too (`H`, `Learning`).
2. **Make home a family dashboard, not "Your account".**
   - Title "Your family".
   - Request first (M2).
   - One tap target per card: today "Progress" and "How Zinzi is getting on" lead to two different pages.
   - Two columns on a computer: `<Page wide>` and `md:grid-cols-2` at `H:182`. Now it is a phone-width strip on an empty screen.
   - Move phones, notifications, consent, log out and delete account to a "Settings" section or page, with consent one tap away and named.
3. **Show growth where history really exists.** "Shown alone 26 Nov, still knows it 13 Dec" is the thing worth paying for, but it sits second, in small print.
   - Lead that card with "4 skills shown alone and still remembered later", counted from `p.improved` with level `remembers_it`.
   - For grades without steps, never imitate this.

Also tidy the vertical rhythm. Large gaps around the language links and folds, and full-width outlined buttons for everything, are what make it look like a form.

## Child page: simpler grouping (`P/page.tsx`)

Today it has about 11 equal outlined buttons in 9 blocks (picture, EN phone: 1772px high). Proposed, with the switch on:

1. **Header (123-151):** picture, name, grade. Move the language line (132-135) into "Settings".
2. **One card "How it is going" (164-184):**
   - the same bar, Next and You lines as on home, with one blue button to `/progress`;
   - then a row list with arrows: This week; Practice tests (move from 361-366, with the "to check" count shown); Check-ups (move from 272-285, drop the paragraph at 277);
   - "Recent activity" fold (287-296) last.
3. **"School" card:** In class now (298-321), then "Add a test, project or sport" (368-373).
4. **Fold "Settings for Zinzi":**
   - Edit profile or PIN (375-380);
   - Suggestions switch and earlier missions (342-359);
   - what the child told us (323-340);
   - how the Homework Helper works (179-181).
5. **"Zinzi's data" (381-403):** heading stays visible, with Download and Delete as two plain rows. Do not fold these.

Use one shared row style, such as the "Topics, answers and lessons ›" links in `ProgressView.tsx:146-156`, instead of the repeated outlined buttons. That leaves one main button and four short blocks. Keep the locked-PIN alert (154-162) and the reading note (153) on top. Rename the page from "Progress" to the child's name. Then update the two texts on home that tell the parent to open "Progress": the locked-PIN message (`src/i18n/parent/en.ts:59`, `af.ts:58`) and the delete-a-child's-data note in `H`.

## Not checked / limits
- Large-text zoom, a real screen reader, month view, offline.
- The open state of each fold (pictures show them closed).
- Afrikaans needs a first-language reader; label wording needs a teacher.
- "Understood in 5 seconds" is my judgement, not a test with parents. LE8 names 15 to 30 seconds as an unproven target. Open-question: try it with 3 to 5 parents.