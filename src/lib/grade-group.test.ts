import { afterEach, expect, it, vi } from "vitest";
import { resetConfigForTests } from "./config";
import { gradeGroup } from "./grade-group";
import { inviterFor } from "./inviter";

afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});

it("LE1.08: Grades 1-3, 4-6 and 7", () => {
  expect([1, 2, 3, 4, 5, 6, 7].map(gradeGroup)).toEqual([
    "young",
    "young",
    "young",
    "middle",
    "middle",
    "middle",
    "senior",
  ]);
});

it("LE2-AC04: the draft library needs both the switch and leave to show draft content", () => {
  const child = { id: "c", gradeNumber: 2, language: "af", nickname: "Lindi", pinHash: "secret" };
  const at = new Date("2027-03-01T23:30:00Z");
  for (const [key, value] of [
    ["DATABASE_URL", "postgresql://user:pw@localhost:5432/none"],
    ["APP_URL", "http://localhost:3000"],
    ["AUTH_SECRET", "x".repeat(40)],
  ])
    vi.stubEnv(key, value);
  for (const home of [true, false])
    for (const drafts of [true, false]) {
      vi.stubEnv("INTELLIGENT_HOME", String(home));
      vi.stubEnv("ALLOW_DRAFT_CONTENT", String(drafts));
      resetConfigForTests();
      const inviter = inviterFor(child, at);
      if (home && drafts)
        // Only what the words need, and the day in South Africa.
        expect(inviter).toEqual({
          id: "c",
          gradeNumber: 2,
          language: "af",
          nickname: "Lindi",
          day: "2027-03-02",
        });
      else expect(inviter).toBeUndefined();
    }
});
