/**
 * Not a check: the way to fill a LOCAL demonstration family with the simulated children (see
 * scripts/test-environment/demo-learners.ts). It runs here because the children's rules read what
 * teaching really reached them through this rig. Skipped unless DEMO_FAMILY names the made-up
 * parent's email address; the browser journey (e2e/full-journey.spec.ts) then opens the screens.
 *
 *   DEMO_FAMILY=<parent email> TEST_ENVIRONMENT=temporary B51_SLICE1=true TEACHING_ENGINE=true \
 *   ALLOW_DRAFT_CONTENT=false npx vitest run --project engine-regression demo-family
 */
import { writeFileSync } from "node:fs";
import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { testDb } from "@/db/test-helpers";
import { DEMO_DAYS, demoFamily } from "../../../scripts/test-environment/demo-learners";

it.skipIf(!process.env.DEMO_FAMILY)(
  "fills the demonstration family",
  async () => {
    const db = testDb();
    const names = process.env.DEMO_LEARNERS?.split(",") ?? Object.keys(DEMO_DAYS);
    const log = await demoFamily(db, process.env.DEMO_FAMILY!, names);
    if (process.env.DEMO_LOG) writeFileSync(process.env.DEMO_LOG, log.join("\n"));
    expect(log.filter((l) => l.startsWith("== ")).length).toBe(names.length);
    await db.$disconnect();
  },
  1_200_000,
);
