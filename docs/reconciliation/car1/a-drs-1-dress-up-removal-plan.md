# A-DRS-1: plan to remove website dress-up (plan only)

CAR1 assignment A-DRS-1 (register MAS-20, EXP-15; issue #60), written 24 December 2026. **This is a
plan. Nothing is removed until the founder gives the change its own go-ahead.**

- **Goes:** the website's dress-up, meaning the XP-unlocked hats and backgrounds the child's animal
  wears, and the `/kids/dress-up` page.
- **Stays:** mascot celebrations and encouragement (moods, cheering, jumps for joy). The rule of XP
  only, small daily cap and cosmetic only (FD-0012) is unchanged.
- **Out of scope:**
  - the Pizza Shop's star-unlocked decorations (open question 252);
  - the phone's "My clubhouse" tile, because its files are hash-pinned (section 1, Phone).
- **Background:** FD-0011 (21 December 2026) removed clothing bought with stars and accessory
  economies, and listed XP dress-up as a leftover whose retirement was still open (open question
  252). Register row MAS-20 records the retirement decision of 24 December 2026.
- **Review:** independent privacy review on 24 December 2026, AI-checked. The first draft failed:
  it missed the privacy notice and terms pages and one e2e test, and had three factual errors.
  All findings are applied below.

## 1. What exists today (checked 24 December 2026, candidate 9776d9c)

| Part                       | Where                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | What it does                                                                                                                                                                                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dress-up page and action   | `src/app/kids/dress-up/page.tsx`, `actions.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | The child picks a hat and a background that XP has unlocked. The action is scoped by `requireChild()`                                                                                                                                                             |
| Item list and unlock rules | `src/lib/outfits.ts` (`HATS`, `BACKGROUNDS`, `hatFor`, `backgroundFor`, `newlyUnlocked`, `nextUnlock`)                                                                                                                                                                                                                                                                                                                                                                                                                                                | XP thresholds; "next unlock at ..."                                                                                                                                                                                                                               |
| Saving a choice            | `src/lib/choose-outfit.ts` (`chooseOutfit`, `LockedItemError`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Refuses a locked or unknown item                                                                                                                                                                                                                                  |
| The animal wearing it      | `src/components/kids/Buddy.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Draws the hat and background. It also draws every mood and celebration, which stay                                                                                                                                                                                |
| Pages and types            | `src/app/kids/{checkup,journey,practice,test}/…/page.tsx` and `src/app/kids/mission/page.tsx` pass `hat` and `background`. The types are `src/components/kids/Tutor.tsx:327` (`TutorBuddy`) and `src/app/kids/practice/[sessionId]/QuestionCard.tsx:40`                                                                                                                                                                                                                                                                                               | Hand the choice to the Buddy                                                                                                                                                                                                                                      |
| Unlock progress lines      | `src/app/kids/home/page.tsx:326-352`; `src/app/kids/practice/[sessionId]/page.tsx:182-186` (`newlyUnlocked`, and a `/kids/dress-up` link in `Unlocks`); `src/app/kids/mission/page.tsx:151`                                                                                                                                                                                                                                                                                                                                                           | "Next unlock at N XP", "All unlocked", and a celebration when an item unlocks                                                                                                                                                                                     |
| Home menu link             | `src/app/kids/home/Horizon.tsx:122-136`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | "My clubhouse" opens `/kids/dress-up`                                                                                                                                                                                                                             |
| Stored data                | `learner_profiles.outfitHat` and `outfitBackground` (`prisma/schema.prisma:766-767`; migration `20261205090000_levels_and_dress_up`, whose check allows only short built-in keys)                                                                                                                                                                                                                                                                                                                                                                     | The child's current choice                                                                                                                                                                                                                                        |
| Data readers               | `src/lib/child-data.ts:51-52` (export; `EXPORT_FORMAT_VERSION = 1` at :21); `src/lib/family-device.ts:271-272` (`findLearnerSession`); `src/app/api/mobile/v1/profile/route.ts:16-17`; `src/lib/learners.db.test.ts:310-311`                                                                                                                                                                                                                                                                                                                          | Export. `findLearnerSession` is the child session lookup used by every web child page and the phone API. Phone profile: the phone app does not draw the choice (MAS-20)                                                                                           |
| Legal notices              | `src/app/privacy/page.tsx:88` ("cosmetic choices (the hat and background for their animal)"); `src/app/terms/page.tsx:102` ("Stars, outfits and stickers are for fun"); `src/legal/versions.ts:7-8` (`PRIVACY_NOTICE_VERSION`, `TERMS_VERSION`)                                                                                                                                                                                                                                                                                                       | Tell parents what is held. Changing the wording means a new version, and parents are asked to agree again                                                                                                                                                         |
| Words                      | `src/i18n/en.ts` and `af.ts` (en.ts:45, 123-134): `dressUp`, `dressUpAnimal`, `dressUpYour`, `unlockedNew`, `moreXpToUnlock`, `earnXp`, `hats`, `backgrounds`, the item names, `nextUnlockAt`, `allUnlocked`                                                                                                                                                                                                                                                                                                                                          | **Both files are frozen** (`scripts/review/dx-freeze.ts`)                                                                                                                                                                                                         |
| Tests                      | `src/lib/outfits.db.test.ts` (lines 24, 38, 50, 57); `src/i18n/i18n.test.ts:5,33`; `e2e/stage37.spec.ts:100-106`; `e2e/accessibility.spec.ts:151-154`; `e2e/practice.spec.ts:210-222`                                                                                                                                                                                                                                                                                                                                                                 | Unlock rules, locked items refused, no free text, names in both languages, page accessibility, cheering after a new outfit, the practice walk-through ("10 more XP to unlock the cap", "My clubhouse", "Sunshine")                                                |
| Phone                      | `mobile/model.cjs:50`, `HorizonHome.js:279`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | A "My clubhouse" tile that opens a "Not connected yet" centre. **Out of scope:** `HorizonHome.js`, `AdventureHome.js` and `LiveLearner.js` are hash-pinned (`mobile/tests/visualStandard.test.cjs`). A follow-up needs the founder's approval for the home screen |
| Other                      | `src/app/globals.css:116` (a comment)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Names the hat                                                                                                                                                                                                                                                     |
| Contract and other docs    | Doc 02 (`docs/mobile/integration/02*.md`): line 52 (profile fields) and line 690 (the planned `outfit` GET/PUT, never built; handover C27 "Sample only"). The child data definition "…language choices and outfit" in `03-authentication-and-security.md:76` and `14-native-app-handover.md:86`. Also doc 14 lines 324-325, 423 (C5), 526 and 636; `01-backend-inventory.md:34`; `11-integration-progress.md:168-171, 314-317`; `12-graphics-needed.md:119, 139`; `15-technical-ownership-handover.md:68`; `docs/specs/stage-37-character-artwork.md` | The phone contract, and descriptions of the child's data                                                                                                                                                                                                          |

## 2. The change, in order (one bounded set of commits, after the go-ahead)

1. **Screens.**
   - Delete `src/app/kids/dress-up/`. The old address redirects to `/kids/home`, so a saved link
     lands safely.
   - The Buddy stops drawing hats and backgrounds. The `hat` and `background` props, their types
     (`TutorBuddy`, the practice `QuestionCard` prop) and their drawing go. Moods, cheering and
     celebrations are untouched.
   - The five pages stop passing them.
2. **XP lines.**
   - "Next unlock at N XP" and "all unlocked" are replaced by the plain XP total, or by nothing
     (founder question 2).
   - The unlock celebration (`newlyUnlocked`) and the `Unlocks` link go. The level-up and mission
     celebrations stay.
3. **The home menu.** "My clubhouse" becomes "My Progress" (LE2.05, recorded in EXP-15 and
   `car1/README.md`), or is removed until My Progress exists (founder question 3).
4. **Code and the phone contract.**
   - Delete `src/lib/outfits.ts` and `src/lib/choose-outfit.ts` once nothing imports them.
   - The profile route and `findLearnerSession` stop reading the two fields.
   - For one release the phone contract keeps returning `outfitHat: null` and
     `outfitBackground: null`, so an older phone build does not break. Then the fields go, noted
     in doc 02.
   - The planned `outfit` GET/PUT is struck from doc 02.
5. **Words.**
   - `en.ts` and `af.ts` are frozen, so the dress-up words stay, unused.
   - A test lists them as retired, so they cannot quietly be used again.
   - Removing them later needs approval to change the frozen files (founder question 4).
6. **Data.** See section 3.
7. **Legal notices.**
   - The privacy notice (`privacy/page.tsx:88`) and the terms (`terms/page.tsx:102`): at step 1
     they say the last choice is "kept until cleared; no longer used"; at step 2 the wording is
     removed.
   - Each wording change follows `src/legal/versions.ts` (a new version, and parents asked to
     agree again), unless the founder and a lawyer decide otherwise (founder question 5).
8. **Docs.**
   - `docs/data-inventory.md` (the two fields).
   - `prisma/schema.prisma` and `prisma/migration-order.txt` with each migration (checked by
     `src/db/migration-order.test.ts`).
   - The child data definition in docs 03 (line 76) and 14 (line 86), at step 2.
   - Dated notes in the other docs listed in section 1.
   - Register rows MAS-20 and EXP-15.

## 3. The stored choices (history and export)

Each field holds one short built-in key, such as `"crown"` or `"sunset"`. It is the child's own
choice: personal data, but low risk, because the database allows only built-in keys and never
free text. Nothing else reads the fields: no audit, notification, parent screen, seed or
test-environment data. Once the feature is gone they serve no purpose.

| Option                                | What happens                                                                                                                                                                                                                                                                                                                                                                                                                | For                                                                               | Against                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **A: keep, then clear (recommended)** | **Step 1** (with the screen change, no migration): nothing writes the fields. The export keeps them, labelled "retired feature: last dress-up choice", with a new export format version. Deleting a child or the whole account still removes the row (`deleteChild`, `account-deletion.ts`). **Step 2** (a later migration, after the founder's retention decision): set both to NULL, then drop the check and the columns. | Nothing is lost before the founder decides. Step 1 can be undone; step 2 is final | Two changes; data kept a little longer than it is used |
| B: clear now                          | One migration sets both to NULL and drops the check and the columns, together with the screen change. The export no longer has them.                                                                                                                                                                                                                                                                                        | Least data kept (POPIA minimisation)                                              | The historical choice is gone; cannot be undone        |
| C: keep for good                      | The columns stay, read-only, and are exported.                                                                                                                                                                                                                                                                                                                                                                              | No migration                                                                      | Keeps data with no purpose, against data minimisation  |

- **Real families:** none yet. The preview has made-up data only.
- **Hosted migration:**
  - A migration that clears or drops the fields is a hosted database change.
  - The approved path (`.github/workflows/database-changes.yml`,
    `docs/specs/cra5e3/a2-database-changes.md`) says nothing in it "resets, drops or wipes a
    database". Dropping columns therefore needs the founder's explicit go-ahead against that rule.
- **Backups:** dropped values stay in backups and the recovery branch until those expire
  (`docs/operations.md`).
- **Retention:** how long data from a retired feature may be kept is a founder question, possibly
  with a lawyer (CLAUDE.md, "Flag, don't decide").

## 4. Tests (written with the change; none is skipped or weakened)

- **The feature is gone.**
  - `/kids/dress-up` redirects home and shows no dress-up text, in English or Afrikaans.
  - No child page links to it.
  - No server action or route accepts an outfit, and posting the old form changes nothing.
- **The Buddy.**
  - It shows every mood and celebration and never draws a hat or background, even while the
    database still holds a choice (Option A, step 1).
  - The accessibility check runs on the screens that show it.
- **XP.**
  - The daily cap and the cosmetic-only rule are unchanged; the existing XP tests still pass.
  - No unlock wording appears anywhere a child sees.
- **Data.**
  - Step 1: the export still has the last choice, with the exact label and the new format version
    (`src/lib/child-data.db.test.ts`). Deleting a child or the account removes it. The existing
    cross-family tests still pass.
  - After step 2: the fields are absent from the export and the schema.
- **Data inventory.** A new test compares the `learner_profiles` fields in `prisma/schema.prisma`
  with `docs/data-inventory.md`, so a dropped or added field cannot leave the inventory out of
  date.
- **Phone.**
  - The profile route returns `outfitHat: null` and `outfitBackground: null` during the
    compatibility release.
  - The phone app's tests pass (`mobile` npm test), and no hash-pinned file changes.
- **Words.**
  - A test lists every retired word (section 1) and checks that none is used outside the frozen
    files.
  - dx-freeze stays intact.
  - The two-language names check in `src/i18n/i18n.test.ts:33`, which imports `HATS` and
    `BACKGROUNDS`, moves to this retired list; it is not dropped.
- **Replaced tests.**
  - `src/lib/outfits.db.test.ts` goes with its code. Its locked-item and no-free-text cases
    become "the action no longer exists" checks.
  - `e2e/practice.spec.ts:210-222`: the unlock line and the clubhouse steps are replaced. The
    cross-child check right after them (lines 224-229) stays unchanged.
  - `e2e/stage37.spec.ts` keeps its cheering check, now triggered by finishing a practice round.
  - The dress-up step in `e2e/accessibility.spec.ts` becomes the home page.
  - `src/lib/learners.db.test.ts:310-311`: the two expected fields are updated. The rest of the
    comparison stays just as strict.
- **Gates:** full `npm run ci` and required-full-ci pass; the dx-freeze check is intact.

## 5. Founder questions (open question 320)

1. **Data:** A (keep, then clear; recommended), B (clear now) or C (keep for good)?
2. **XP wording:** after the change, show the plain XP total (recommended) or no XP line?
3. **"My clubhouse":** replace it with My Progress (LE2.05; recommended once that page exists), or
   remove it for now?
4. **Frozen words:** may a later change remove the unused dress-up words from `en.ts` and `af.ts`?
   This change does not need it.
5. **Notices and retention (founder and a lawyer):**
   - Does each change to the privacy and terms wording need a new notice version and fresh
     agreement?
   - How long may a retired feature's data, and its copies in backups, be kept?
6. **Phone tile:** approve a separate, hash-pinned home-screen change for the phone's "My
   clubhouse" tile, or leave it as it is?

**Estimated size:**

- About 20 files and the docs listed above.
- Option A: no migration for step 1, one migration for step 2. Option B: one migration now.
- No new dependency and no cost.
