import { it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { writeFileSync } from "node:fs";
import { testDb } from "@/db/test-helpers";
import { ENGINE_VERSIONS, runVersion } from "./standard";
it("diag", async () => {
  const e = ENGINE_VERSIONS.find((v) => v.version === "v4.3-b51")!;
  const run = await runVersion(e.env, "desc", 20270301);
  const kid = await testDb().learnerProfile.findFirstOrThrow({ where: { nickname: "Lerato-B" } });
  const js = await testDb().skillJourney.findMany({ where: { learnerProfileId: kid.id }, include: { decisions: { orderBy: { seq: "asc" } }, }, orderBy: { startedOn: "asc" } });
  writeFileSync(process.env.DIAG_OUT!, JSON.stringify({ log: run.logs.get("Lerato-B"), js, others: [...run.logs.keys()].map((k) => [k, run.journeys.get(k)]) }, null, 1));
}, 3_000_000);
