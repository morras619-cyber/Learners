# 06 · Offline learning and sync

Status: **Founder decision recorded (12 December 2026); design [PROPOSED].** Nothing offline exists today. The mobile app saves only the buddy choice and a "mission done" flag on the phone. [CONFIRMED]

**Founder decision:** ordinary downloaded practice gives immediate provisional marking, hints, explanations and worked examples offline. The server stays authoritative and re-marks after sync. Offline practice never establishes independent mastery, diagnostic confirmation or retention. Protected assessments never expose their answers in downloadable content.

This is a later phase (Phase 13 in document 11). It depends on the content packs (document 04) and on the evidence classes (document 05).

## Goals

1. A child can keep practising with no signal or no data.
2. Nothing practised offline is lost.
3. Offline work **never** inflates what Learners claims the child can do alone.
4. Data use stays small, because many families pay for mobile data.
5. There is no second educational engine on the phone.

## What works offline

| Feature                                                             | Offline?                    | How                                                                                           |
| ------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------- |
| Practice on downloaded topics                                       | Yes                         | Questions from a content pack; answers recorded locally                                       |
| Feedback right/wrong                                                | **Yes, provisional**        | Shared, versioned marking rules in the pack (document 04); confirmed by the server after sync |
| Hints                                                               | Yes                         | Hints are in the pack (they contain no answer)                                                |
| "Show me how" worked examples                                       | Yes                         | Pre-built examples in the pack; the answer counts as "assisted"                               |
| Help ladder: explanation, similar question, answer                  | Yes, for ordinary practice  | Explanations and similar questions in the pack; everything after help is "assisted"           |
| Check-ups, re-checks, practice tests, exams, teaching-engine checks | **No**                      | Protected assessments: online only, answers never downloaded                                  |
| Missions                                                            | View only                   | Last downloaded mission; steps that need the server wait                                      |
| XP                                                                  | Shown as "pending"          | Awarded by the server on sync, within the daily cap                                           |
| Buddy, dress-up                                                     | Yes                         | Cosmetic; choice synced later                                                                 |
| Parent report                                                       | Last downloaded copy, dated | "Last updated …"                                                                              |

## The offline queue on the phone

- It is stored in the app's private storage, never on shared storage.
- Each item: `{clientId (random), sessionRef, questionRef, answer, timeTakenMs, hintShown, exampleShown, answeredAtDevice, packVersion}`.
- **No child names or anything new is stored.** The queue is listed in `docs/data-inventory.md`.
- It is deleted after the server confirms it.
- **Limit:** for example, 200 answers or 7 days. Older items are kept but shown as "please connect". [PROPOSED]

## Sync (one request, small)

`POST /api/mobile/v1/sync/batch` with up to 50 queued answers.

The server, for each item:

1. checks that the session token's child owns the referenced practice session (family scoping, as today);
2. **ignores duplicates** by `clientId`, so retries are safe;
3. marks the answer with the **existing server marker** against the stored plan;
4. stores it with evidence class `practice_offline` (document 05);
5. applies XP within the daily cap. XP is dated by **server receive time**, so clock changes cannot gain extra XP;
6. compares its result with the phone's provisional result (`markingVersion`); a disagreement is corrected for the child and logged as a defect;
7. returns per item: `{clientId, correct, correctedFromProvisional}`.

**Conflicts:**

- **The server always wins.** If the session was already finished online, or the content was retired, the item is stored as practice and flagged; it is not an error.
- **Time:** the phone's clock is stored only as information. "Today", due dates and streak-free XP use the server's South African day.

## How offline sessions are created

When a child starts practice offline, the phone needs a session the server will recognise later. Two options:

- **A. Pre-issued offline sessions** (recommended). While online, the phone asks for a few "offline practice" sessions per downloaded topic. The server builds and stores each plan exactly as `createSession` does today, with answers kept on the server, and returns the questions without answers. Offline answers then fill these sessions. This reuses the existing session code entirely.
- **B. Phone-made sessions.** The phone picks questions from the pack and the server reconstructs them on sync. This is more complex and risks a second selection engine. Not recommended.

## Data-saving design

- **Compressed responses** everywhere.
- **ETag** on lists that rarely change.
- **One question at a time** online. There are no image downloads, because pictures are data.
- **Content packs** only on request, Wi-Fi by default, and only changed packs.
- **Sync in batches** of up to 50 answers in one request, instead of one request per answer when offline.
- **No background polling.** The mobile dashboard currently checks the date every second; replace that with a check when the app opens or returns to the foreground.
- **Target:** a normal online practice day (2 rounds) uses under 150 KB.

## Database side (from the network audit)

These keep the server and database cheap:

- replace whole-bank reads with "does any exist?" queries;
- fix the study-plan N+1;
- cache content version per deploy;
- skip the seed when content has not changed.

They are Phase 0 work and do not change any educational result.
