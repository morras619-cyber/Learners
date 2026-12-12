# 13. Remove the automatic database reset from the phone branch

For: the mobile developer (branch `learners-mobile-development`). From: the backend work on
`integration`. Founder requirement, 12 December 2026. Background: docs/deployment-safety.md.

> **Status: done (commit 3ec8c7d, 12 December 2026).** The phone branch's build script now
> refuses to run, and its `vercel.json` switches its website deployments off; Vercel recorded
> no deployment for that commit. The two unused `preview-reset` files remain on the phone
> branch and disappear at the next merge from `integration`. That merge has two deliberate
> conflicts (`vercel.json`, `scripts/vercel-build.ts`): keep the phone branch's versions there,
> and never copy them into `integration`. Rules: docs/deployment-safety.md, section 7.
> The text below is kept as the original request.

## Why

The phone branch still has the old website build script. On a Vercel preview, if the curriculum
import is refused, it runs `prisma migrate reset --force` and imports again
(`scripts/vercel-build.ts` with `scripts/preview-reset.ts`, from commit 6e01edf). Every preview
shares one database, so a phone-branch build can **wipe the database every other preview
uses**. The founder has ruled that no build ever resets or wipes a database; `integration`
removed this on 12 December (8e534fc), but the phone branch never received that change.

Vercel will also be told to skip website builds from the phone branch (founder setting), but
that is a second layer only: the reset code itself must go.

## What to do (please do not change anything else)

**Preferred: merge `integration` into `learners-mobile-development`.**

- A trial merge (computed without changing either branch, 12 December 2026, `integration` at
  ea0f89a, phone branch at 35191a0) has **no conflicts**.
- It brings: the build script without any reset, `scripts/vercel-build.test.ts` (fails if a
  reset ever comes back), `vercel.json` and `scripts/build/vercel-ignore.mjs` (skips website
  builds for documentation and `mobile/` changes and, after the pending approval, for this
  branch by name), the Phase 0 import speed-ups, and the question fixes.
- It deletes `scripts/preview-reset.ts` and `scripts/preview-reset.test.ts` (already gone on
  `integration`).
- Nothing under `mobile/` is touched by `integration`.
- Then run the phone app's own checks (`mobile-ci`), and the website checks if you can.

**If a merge is not possible right now**, the minimum is one commit on the phone branch:

1. delete `scripts/preview-reset.ts` and `scripts/preview-reset.test.ts`;
2. in `scripts/vercel-build.ts`, replace the seed-and-reset block with
   `run("prisma migrate deploy"); run("tsx scripts/db/seed.ts");` (a refused import then simply
   stops the build), and remove the `preview-reset` import and `spawnSync`;
3. copy `scripts/vercel-build.test.ts` from `integration`, so the reset cannot come back.

## How we will check

- `git grep -n "migrate reset" origin/learners-mobile-development -- scripts` returns nothing.
- `scripts/preview-reset.ts` no longer exists on the branch.
- The founder confirms; the backend side re-runs its audit of the phone branch's question
  files against the marking lock (a phone-branch import must never change a published id).

Please reply in `11-integration-progress.md` (or to the founder) with the commit id.
